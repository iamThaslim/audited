"""Generate the student Al Noor case from the two supplied workbooks."""

import argparse
import json
import posixpath
import re
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
REL = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"
REF = re.compile(r"(\$?)([A-Z]{1,3})(\$?)(\d+)")
FORMULA_TOKEN = re.compile(
    r'"(?:[^"]|"")*"|(?:\'(?:[^\']|\'\')*\'|[A-Za-z_][A-Za-z0-9_.]*)!|'
    r'(?<![A-Z0-9_.])\$?[A-Z]{1,3}\$?\d+(?![A-Z0-9_.(])'
)


def number(column):
    result = 0
    for char in column:
        result = result * 26 + ord(char) - 64
    return result


def letters(column):
    result = ""
    while column > 0:
        column, remainder = divmod(column - 1, 26)
        result = chr(65 + remainder) + result
    return result


def relocate(formula, start, end):
    _, start_col, _, start_row = REF.fullmatch(start).groups()
    _, end_col, _, end_row = REF.fullmatch(end).groups()
    col_delta = number(end_col) - number(start_col)
    row_delta = int(end_row) - int(start_row)

    def shift(token):
        match = REF.fullmatch(token.group())
        if not match:
            return token.group()
        col_fixed, col, row_fixed, row = match.groups()
        return (
            col_fixed + letters(number(col) + (0 if col_fixed else col_delta))
            + row_fixed + str(int(row) + (0 if row_fixed else row_delta))
        )

    return FORMULA_TOKEN.sub(shift, formula)


def read_workbook(path):
    with ZipFile(path) as archive:
        read = lambda name: ET.fromstring(archive.read(name))
        strings = []
        if "xl/sharedStrings.xml" in archive.namelist():
            strings = [text(item) for item in read("xl/sharedStrings.xml")]
        workbook = read("xl/workbook.xml")
        rels = {
            item.attrib["Id"]: item.attrib["Target"]
            for item in read("xl/_rels/workbook.xml.rels")
        }
        styles = read("xl/styles.xml")
        formats = {int(item.get("numFmtId")): item.get("formatCode") for item in styles.iter(NS + "numFmt")}
        xfs = [(int(item.get("fillId", "0")), int(item.get("numFmtId", "0"))) for item in styles.find(NS + "cellXfs")]
        sheets = {}
        for sheet in workbook.find(NS + "sheets"):
            target = rels[sheet.attrib[REL]]
            root = read(target.lstrip("/") if target.startswith("/") else posixpath.normpath("xl/" + target))
            elements = list(root.iter(NS + "c"))
            shared = {}
            for cell in elements:
                formula = cell.find(NS + "f")
                if formula is not None and formula.get("t") == "shared" and formula.text:
                    shared[formula.get("si")] = (cell.get("r"), formula.text)
            cells = {}
            for cell in elements:
                ref = cell.get("r")
                formula = cell.find(NS + "f")
                expression = None
                if formula is not None:
                    expression = formula.text
                    if expression is None and formula.get("t") == "shared":
                        start, source = shared[formula.get("si")]
                        expression = relocate(source, start, ref)
                cell_type = cell.get("t", "n")
                raw = cell.findtext(NS + "v")
                if cell_type == "s" and raw is not None:
                    value = strings[int(raw)]
                elif cell_type == "inlineStr":
                    value = text(cell)
                elif cell_type in ("str", "e"):
                    value = raw
                elif raw is not None:
                    value = bool(int(raw)) if cell_type == "b" else float(raw)
                else:
                    value = None
                fill, fmt = xfs[int(cell.get("s", "0"))]
                code = formats.get(fmt, "").lower()
                fmt_kind = "percent" if fmt in (9, 10) or "%" in code else (
                    "date" if 14 <= fmt <= 22 or "yy" in code else "number"
                )
                cells[ref] = (value, expression, fill, fmt_kind, cell_type)
            merges = {}
            for token in root.iter(NS + "mergeCell"):
                left, right = token.get("ref").split(":")
                merges[left] = right
            sheets[sheet.get("name")] = (cells, merges)
        return sheets


def text(element):
    return "".join(child.text or "" for child in element.iter(NS + "t"))


def create_case(student_path, solution_path):
    student = read_workbook(student_path)
    solution = read_workbook(solution_path)
    if student.keys() != solution.keys() or len(student) != 18:
        raise ValueError("The two workbooks must contain the matching 18 Al Noor sheets.")
    output = []
    for name, (cells, merges) in student.items():
        rows = {}
        for ref, (value, expression, fill, fmt, cell_type) in cells.items():
            calculation = expression
            answer = None
            if fill == 3 and value is None and not expression:
                solution_value, helper, _, _, helper_type = solution[name][0].get(ref, (None, None, None, None, "str"))
                # Conclusions belong to the student. Import only calculation rules,
                # never the solution's cached values or written conclusions.
                if helper and not (name == "SUM" and ref in ("D34", "D35")):
                    calculation = helper
                else:
                    answer = fmt if helper_type == "n" else "text"
            if value is None and not calculation and not answer:
                continue
            if calculation and re.search(r"\[|\]|\b(?:HYPERLINK|WEBSERVICE)\s*\(", calculation, re.I):
                raise ValueError(f"Unsupported external formula at {name}!{ref}")
            _, col, _, row = REF.fullmatch(ref).groups()
            item = {"ref": ref, "col": number(col)}
            if calculation:
                item["formula"] = calculation
            elif answer:
                item["input"] = answer
                if solution_value is None and not helper:
                    item["optional"] = True
            else:
                item["value"] = value
            if fmt != "number":
                item["format"] = fmt
            if fill == 2:
                item["heading"] = True
            if ref in merges:
                _, end_col, _, _ = REF.fullmatch(merges[ref]).groups()
                item["span"] = number(end_col) - number(col) + 1
            rows.setdefault(int(row), []).append(item)
        output.append({
            "name": name,
            "rows": [{"row": row, "cells": sorted(row_cells, key=lambda cell: cell["col"])} for row, row_cells in sorted(rows.items())],
        })
    return output


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("student", type=Path)
    parser.add_argument("solution", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.write_text(json.dumps(create_case(args.student, args.solution), ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
