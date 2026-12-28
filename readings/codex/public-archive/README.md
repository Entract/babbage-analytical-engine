# A guide to the Babbage papers

The [museum collection](https://collection.sciencemuseumgroup.org.uk/documents/aa110000003) covers several machines and the work of more than one person. The index includes all 1,467 BAB identifiers in the 9 April 2025 [Science Museum Group document dataset](https://coimages.sciencemuseumgroup.org.uk/datasets/index.html). It is a dated snapshot. The index does not claim that every manuscript is known or that every online picture has been studied.

We selected the primary reference, title, catalogue date, identifier and recorded parent. We counted the images attached directly to each record, checking each licence separately. The field called restricted counts images without the expected CC BY-NC-SA 4.0 entry. It makes no determination of ownership or access. We omitted the photographs, their URLs, text descriptions and internal study locations. The category labels, cross-references and suggested readings are our own. The museum links give the latest information available to visitors.

| Case | Records | How to investigate |
|---|---:|---|
| Photographs listed with the expected licence | 1,270 | Check the terms on the record. |
| Image with no open licence listed | 2 | Ask before reproducing it. |
| Group without an image | 124 | Follow the child entries. |
| Image on the parent | 4 | Look up F/067 and F/071. |
| Unused reference or no sheet | 8 | Retain the gap in the numbering. |
| Volume whose receipt is uncertain | 1 | Enquire about Sketch Book XI. |
| Other record with no direct photograph | 58 | Look for a related reference or ask the museum about a scan. |

Among the last 58, 28 belong to K, nine to H, six to U, three to W, two each to A, T and V, and one each to B, D, J, L, X and Y. Six enquiries in the initial five series include the two rights checks. No record here implies that a sheet is lost. For the reasons to prioritise particular sheets, see [the evidence register](../../../reports/analytical-engine-sources.md).

## Repeat

Use Python 3.11 or later. Run `python -B index.py PATH_TO_INDEX` to validate the distributed JSON. To re-create it at a new path append `--export PATH_TO_DOCUMENTS` using the museum's complete document export named in the script. It checks the source hash, reads 77,409 records, compares identifiers and counts, and writes a metadata-only file. There are no network calls. The page reads the distributed file offline from the local site server.

Titles and dates CC0. Other catalogue text © The Board of Trustees of the Science Museum, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Science Museum Group Collection](https://collection.sciencemuseumgroup.org.uk/). Images have individual terms.
