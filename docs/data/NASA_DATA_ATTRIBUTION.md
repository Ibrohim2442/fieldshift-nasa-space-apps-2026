# FieldShift data attribution and service use

Checked against the linked provider documentation on 1 October 2026. Recheck before a public release or presentation.

## NASA Earth observations

Credit NASA as the source of NASA data and Earth observations used by FieldShift. Describe the product actually used, the access date, and the layer/collection or observation period. Make clear that FieldShift is an independent project and that NASA does not endorse it. NASA's data-use policy permits factual attribution without implying endorsement: <https://www.earthdata.nasa.gov/engage/open-data-services-software/data-use-policy>.

For NASA POWER data, the POWER Referencing Guide asks work products and publications to include both the general POWER reference and a data reference, and to identify the service name, version, and access date. It also requests a link, reference, reprint, or brief description of posters and oral presentations be sent to `larc-power-project@mail.nasa.gov`: <https://power.larc.nasa.gov/docs/referencing/>. Before the Space Apps presentation, confirm the then-current service version in NASA's release guide and include it with the actual access date; don't infer a version from the product name.

Example attribution template (fill in the service version and actual data access date):

> NASA Langley Research Center Prediction Of Worldwide Energy Resources (POWER) project, Agroclimatology Daily API and Monthly API, service version [verify in current release guide], accessed [YYYY-MM-DD]. Data are used by FieldShift for regional climate context. NASA does not endorse FieldShift.

Other used NASA products should be named in context, including NASA LP DAAC HLS, NASA GIBS/EOSDIS, NASA NEX-GDDP-CMIP6, NASA EONET, and CMR metadata. A visible map/source label and linked source are not a substitute for a product citation in a poster or presentation.

## ISRIC SoilGrids

ISRIC documents SoilGrids products under the Creative Commons Attribution 4.0 license (CC BY 4.0). Credit ISRIC SoilGrids, link the license, and state that FieldShift's values are neighborhood summaries of Q0.5 model predictions rather than lab measurements: <https://docs.isric.org/globaldata/soilgrids/SoilGrids_faqs_02.html>.

FieldShift uses the SoilGrids WCS for a small regional subset. ISRIC identifies WCS as an access path for subsets and warns that its REST API v2 is paused and subject to a 5-calls-per-minute fair-use policy. Do not switch to that REST API or stress public ISRIC/NASA services as part of load tests; use the mocked test harness for load testing and only controlled low-volume provider checks: <https://docs.isric.org/globaldata/soilgrids/wcs.html>.

## FieldShift exports and release checks

- The live UI identifies NASA as the data source and links to provider documentation.
- Markdown planning briefs include a no-endorsement statement and NASA POWER citation guidance.
- GeoJSON evidence metadata includes NASA acknowledgment, the independent-project note, the SoilGrids license, and source-policy links.
- Before a public presentation, add the verified NASA POWER service version and actual access date to the slide citation, and review the current requirements for every NASA product shown.
- NASA's POWER team asks users to send a reference/link or brief description of presentations that use POWER. The project team should handle that follow-up; FieldShift does not send external messages automatically.
