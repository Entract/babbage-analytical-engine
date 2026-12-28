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
| No direct image, followed to another record | 4 | See the references below. |
| No identified picture in this search | 54 | Follow related entries or ask about a scan. |

The initial survey left 58 records without direct photographs to investigate. A/028 is on the second view of A/027. W/002/1 and W/002/2 point back to W/002. W/003 directs the reader to R/003 and R/004. The index keeps their original records and adds `follow` links to distinguish these four cases from a missing view. Among the remaining 54, four directly concern Charles’s Analytical Engine, one concerns Henry’s work, two concern machine tools, 34 concern the first Difference Engine and 13 the second. A gap here is no proof that a sheet is lost. For priorities see [the evidence register](../../../reports/analytical-engine-sources.md).

There are 7,467 image references. For the 7,465 with the expected licence the site lists how far our study copies extend. Of 1,270 records, 447 have a larger image for each view, four have some and 819 remain at preview size throughout. The 927 larger views and 6,538 other previews are counts of available material. They do not measure how much we have understood. `study.json` contains only the one-based view numbers with larger copies. We omit the images and their addresses. A/042 and A/053 are the two additional enquiries about access.

Of 664 records on which two precise day fields could be compared, twelve differ. We keep the original catalogue date and the differing `dateValue`, then compare them with the day on the paper where we can. An addition to an older sheet can have a date of its own. See [the dated notes](guide.json) and [the six investigations](decisions.md).

## Repeat

Use Python 3.11 or later. Run `python -B index.py PATH_TO_INDEX` to validate the distributed JSON. To re-create it at a new path append `--export PATH_TO_DOCUMENTS` using the museum's complete document export named in the script. It checks the source hash, reads 77,409 records, compares identifiers and counts, and writes a metadata-only file. The optional document export is needed only for a fresh extraction. From the top of the public copy use `python -B readings/codex/public-archive/repeat.py papers` to validate the distributed index, labels, dated trails and generated guide together. There are no network calls. The page reads the distributed file offline from the local site server.

Titles and dates CC0. Other catalogue text © The Board of Trustees of the Science Museum, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Science Museum Group Collection](https://collection.sciencemuseumgroup.org.uk/). Images have individual terms.
