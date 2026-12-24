<!-- 원문: https://docs.astral.sh/ruff/default-rules/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# 기본 규칙

Ruff는 기본적으로 다음 규칙을 활성화합니다.

??? note "기본 `select` 구성"

    === "pyproject.toml"

        ```toml
        [tool.ruff.lint]
        select = [
            "YTT101",
            "YTT102",
            "YTT103",
            "YTT201",
            "YTT202",
            "YTT203",
            "YTT204",
            "YTT301",
            "YTT302",
            "YTT303",
            "ASYNC100",
            "ASYNC105",
            "ASYNC115",
            "ASYNC116",
            "ASYNC210",
            "ASYNC220",
            "ASYNC221",
            "ASYNC222",
            "ASYNC230",
            "ASYNC251",
            "S102",
            "S110",
            "S112",
            "BLE001",
            "B002",
            "B003",
            "B004",
            "B005",
            "B006",
            "B008",
            "B009",
            "B010",
            "B012",
            "B013",
            "B014",
            "B015",
            "B016",
            "B017",
            "B018",
            "B019",
            "B020",
            "B021",
            "B022",
            "B023",
            "B025",
            "B026",
            "B029",
            "B030",
            "B031",
            "B032",
            "B033",
            "B035",
            "B039",
            "C400",
            "C401",
            "C402",
            "C403",
            "C404",
            "C405",
            "C406",
            "C408",
            "C409",
            "C410",
            "C411",
            "C413",
            "C414",
            "C415",
            "C417",
            "C418",
            "C419",
            "DTZ002",
            "DTZ003",
            "DTZ004",
            "T100",
            "EXE001",
            "EXE002",
            "EXE004",
            "EXE005",
            "FA100",
            "FA102",
            "INT001",
            "INT002",
            "INT003",
            "ISC004",
            "LOG001",
            "LOG002",
            "LOG009",
            "LOG014",
            "LOG015",
            "G010",
            "G101",
            "G201",
            "G202",
            "PIE790",
            "PIE794",
            "PIE796",
            "PIE800",
            "PIE804",
            "PIE807",
            "PIE808",
            "PIE810",
            "PYI001",
            "PYI002",
            "PYI003",
            "PYI004",
            "PYI005",
            "PYI006",
            "PYI007",
            "PYI008",
            "PYI009",
            "PYI010",
            "PYI012",
            "PYI013",
            "PYI015",
            "PYI016",
            "PYI017",
            "PYI018",
            "PYI019",
            "PYI020",
            "PYI025",
            "PYI026",
            "PYI029",
            "PYI030",
            "PYI032",
            "PYI033",
            "PYI034",
            "PYI035",
            "PYI036",
            "PYI041",
            "PYI042",
            "PYI043",
            "PYI044",
            "PYI045",
            "PYI046",
            "PYI047",
            "PYI048",
            "PYI049",
            "PYI050",
            "PYI052",
            "PYI055",
            "PYI057",
            "PYI058",
            "PYI059",
            "PYI061",
            "PYI062",
            "PYI063",
            "PYI064",
            "PYI066",
            "PT010",
            "PT014",
            "PT020",
            "PT025",
            "PT026",
            "PT031",
            "RET501",
            "SIM101",
            "SIM102",
            "SIM103",
            "SIM107",
            "SIM113",
            "SIM114",
            "SIM115",
            "SIM117",
            "SIM118",
            "SIM201",
            "SIM202",
            "SIM208",
            "SIM210",
            "SIM211",
            "SIM220",
            "SIM221",
            "SIM222",
            "SIM223",
            "SIM401",
            "SIM905",
            "SIM911",
            "TC004",
            "TC005",
            "TC007",
            "TC010",
            "PTH124",
            "PTH210",
            "FLY002",
            "I001",
            "N999",
            "PERF101",
            "PERF102",
            "PERF402",
            "E722",
            "E902",
            "W605",
            "D419",
            "F401",
            "F402",
            "F404",
            "F406",
            "F407",
            "F501",
            "F502",
            "F503",
            "F504",
            "F505",
            "F506",
            "F507",
            "F508",
            "F509",
            "F521",
            "F522",
            "F523",
            "F524",
            "F525",
            "F541",
            "F601",
            "F602",
            "F621",
            "F622",
            "F631",
            "F632",
            "F633",
            "F634",
            "F701",
            "F702",
            "F704",
            "F706",
            "F707",
            "F811",
            "F821",
            "F822",
            "F823",
            "F841",
            "F842",
            "F901",
            "PGH005",
            "PLC0105",
            "PLC0131",
            "PLC0132",
            "PLC0205",
            "PLC0206",
            "PLC0208",
            "PLC0414",
            "PLC3002",
            "PLE0100",
            "PLE0101",
            "PLE0115",
            "PLE0116",
            "PLE0117",
            "PLE0118",
            "PLE0303",
            "PLE0304",
            "PLE0305",
            "PLE0307",
            "PLE0308",
            "PLE0309",
            "PLE0604",
            "PLE0605",
            "PLE0643",
            "PLE0704",
            "PLE1132",
            "PLE1142",
            "PLE1205",
            "PLE1206",
            "PLE1300",
            "PLE1307",
            "PLE1310",
            "PLE1507",
            "PLE1519",
            "PLE1520",
            "PLE1700",
            "PLE2502",
            "PLE2510",
            "PLE2512",
            "PLE2513",
            "PLE2514",
            "PLE2515",
            "PLR0124",
            "PLR0133",
            "PLR0206",
            "PLR0402",
            "PLR1704",
            "PLR1708",
            "PLR1711",
            "PLR1716",
            "PLR1722",
            "PLR1730",
            "PLR1733",
            "PLR1736",
            "PLR2044",
            "PLW0120",
            "PLW0127",
            "PLW0128",
            "PLW0129",
            "PLW0131",
            "PLW0133",
            "PLW0177",
            "PLW0211",
            "PLW0245",
            "PLW0406",
            "PLW0602",
            "PLW0604",
            "PLW0642",
            "PLW0711",
            "PLW1501",
            "PLW1507",
            "PLW1508",
            "PLW1509",
            "PLW1510",
            "PLW2101",
            "UP001",
            "UP003",
            "UP004",
            "UP005",
            "UP006",
            "UP007",
            "UP008",
            "UP009",
            "UP010",
            "UP011",
            "UP012",
            "UP014",
            "UP017",
            "UP018",
            "UP019",
            "UP020",
            "UP021",
            "UP022",
            "UP023",
            "UP024",
            "UP025",
            "UP026",
            "UP028",
            "UP029",
            "UP030",
            "UP031",
            "UP032",
            "UP033",
            "UP034",
            "UP035",
            "UP036",
            "UP037",
            "UP039",
            "UP040",
            "UP041",
            "UP043",
            "UP044",
            "UP045",
            "UP046",
            "UP047",
            "UP049",
            "UP050",
            "FURB105",
            "FURB122",
            "FURB129",
            "FURB132",
            "FURB136",
            "FURB157",
            "FURB161",
            "FURB162",
            "FURB163",
            "FURB166",
            "FURB167",
            "FURB168",
            "FURB169",
            "FURB177",
            "FURB181",
            "FURB188",
            "FURB192",
            "RUF007",
            "RUF008",
            "RUF009",
            "RUF010",
            "RUF012",
            "RUF013",
            "RUF015",
            "RUF016",
            "RUF017",
            "RUF018",
            "RUF019",
            "RUF020",
            "RUF022",
            "RUF023",
            "RUF024",
            "RUF026",
            "RUF028",
            "RUF030",
            "RUF032",
            "RUF033",
            "RUF034",
            "RUF040",
            "RUF041",
            "RUF046",
            "RUF048",
            "RUF049",
            "RUF051",
            "RUF053",
            "RUF057",
            "RUF058",
            "RUF059",
            "RUF063",
            "RUF068",
            "RUF100",
            "RUF101",
            "RUF200",
            "TRY002",
            "TRY004",
            "TRY201",
            "TRY203",
            "TRY401",
        ]
        ```

    === "ruff.toml"

        ```toml
        [lint]
        select = [
            "YTT101",
            "YTT102",
            "YTT103",
            "YTT201",
            "YTT202",
            "YTT203",
            "YTT204",
            "YTT301",
            "YTT302",
            "YTT303",
            "ASYNC100",
            "ASYNC105",
            "ASYNC115",
            "ASYNC116",
            "ASYNC210",
            "ASYNC220",
            "ASYNC221",
            "ASYNC222",
            "ASYNC230",
            "ASYNC251",
            "S102",
            "S110",
            "S112",
            "BLE001",
            "B002",
            "B003",
            "B004",
            "B005",
            "B006",
            "B008",
            "B009",
            "B010",
            "B012",
            "B013",
            "B014",
            "B015",
            "B016",
            "B017",
            "B018",
            "B019",
            "B020",
            "B021",
            "B022",
            "B023",
            "B025",
            "B026",
            "B029",
            "B030",
            "B031",
            "B032",
            "B033",
            "B035",
            "B039",
            "C400",
            "C401",
            "C402",
            "C403",
            "C404",
            "C405",
            "C406",
            "C408",
            "C409",
            "C410",
            "C411",
            "C413",
            "C414",
            "C415",
            "C417",
            "C418",
            "C419",
            "DTZ002",
            "DTZ003",
            "DTZ004",
            "T100",
            "EXE001",
            "EXE002",
            "EXE004",
            "EXE005",
            "FA100",
            "FA102",
            "INT001",
            "INT002",
            "INT003",
            "ISC004",
            "LOG001",
            "LOG002",
            "LOG009",
            "LOG014",
            "LOG015",
            "G010",
            "G101",
            "G201",
            "G202",
            "PIE790",
            "PIE794",
            "PIE796",
            "PIE800",
            "PIE804",
            "PIE807",
            "PIE808",
            "PIE810",
            "PYI001",
            "PYI002",
            "PYI003",
            "PYI004",
            "PYI005",
            "PYI006",
            "PYI007",
            "PYI008",
            "PYI009",
            "PYI010",
            "PYI012",
            "PYI013",
            "PYI015",
            "PYI016",
            "PYI017",
            "PYI018",
            "PYI019",
            "PYI020",
            "PYI025",
            "PYI026",
            "PYI029",
            "PYI030",
            "PYI032",
            "PYI033",
            "PYI034",
            "PYI035",
            "PYI036",
            "PYI041",
            "PYI042",
            "PYI043",
            "PYI044",
            "PYI045",
            "PYI046",
            "PYI047",
            "PYI048",
            "PYI049",
            "PYI050",
            "PYI052",
            "PYI055",
            "PYI057",
            "PYI058",
            "PYI059",
            "PYI061",
            "PYI062",
            "PYI063",
            "PYI064",
            "PYI066",
            "PT010",
            "PT014",
            "PT020",
            "PT025",
            "PT026",
            "PT031",
            "RET501",
            "SIM101",
            "SIM102",
            "SIM103",
            "SIM107",
            "SIM113",
            "SIM114",
            "SIM115",
            "SIM117",
            "SIM118",
            "SIM201",
            "SIM202",
            "SIM208",
            "SIM210",
            "SIM211",
            "SIM220",
            "SIM221",
            "SIM222",
            "SIM223",
            "SIM401",
            "SIM905",
            "SIM911",
            "TC004",
            "TC005",
            "TC007",
            "TC010",
            "PTH124",
            "PTH210",
            "FLY002",
            "I001",
            "N999",
            "PERF101",
            "PERF102",
            "PERF402",
            "E722",
            "E902",
            "W605",
            "D419",
            "F401",
            "F402",
            "F404",
            "F406",
            "F407",
            "F501",
            "F502",
            "F503",
            "F504",
            "F505",
            "F506",
            "F507",
            "F508",
            "F509",
            "F521",
            "F522",
            "F523",
            "F524",
            "F525",
            "F541",
            "F601",
            "F602",
            "F621",
            "F622",
            "F631",
            "F632",
            "F633",
            "F634",
            "F701",
            "F702",
            "F704",
            "F706",
            "F707",
            "F811",
            "F821",
            "F822",
            "F823",
            "F841",
            "F842",
            "F901",
            "PGH005",
            "PLC0105",
            "PLC0131",
            "PLC0132",
            "PLC0205",
            "PLC0206",
            "PLC0208",
            "PLC0414",
            "PLC3002",
            "PLE0100",
            "PLE0101",
            "PLE0115",
            "PLE0116",
            "PLE0117",
            "PLE0118",
            "PLE0303",
            "PLE0304",
            "PLE0305",
            "PLE0307",
            "PLE0308",
            "PLE0309",
            "PLE0604",
            "PLE0605",
            "PLE0643",
            "PLE0704",
            "PLE1132",
            "PLE1142",
            "PLE1205",
            "PLE1206",
            "PLE1300",
            "PLE1307",
            "PLE1310",
            "PLE1507",
            "PLE1519",
            "PLE1520",
            "PLE1700",
            "PLE2502",
            "PLE2510",
            "PLE2512",
            "PLE2513",
            "PLE2514",
            "PLE2515",
            "PLR0124",
            "PLR0133",
            "PLR0206",
            "PLR0402",
            "PLR1704",
            "PLR1708",
            "PLR1711",
            "PLR1716",
            "PLR1722",
            "PLR1730",
            "PLR1733",
            "PLR1736",
            "PLR2044",
            "PLW0120",
            "PLW0127",
            "PLW0128",
            "PLW0129",
            "PLW0131",
            "PLW0133",
            "PLW0177",
            "PLW0211",
            "PLW0245",
            "PLW0406",
            "PLW0602",
            "PLW0604",
            "PLW0642",
            "PLW0711",
            "PLW1501",
            "PLW1507",
            "PLW1508",
            "PLW1509",
            "PLW1510",
            "PLW2101",
            "UP001",
            "UP003",
            "UP004",
            "UP005",
            "UP006",
            "UP007",
            "UP008",
            "UP009",
            "UP010",
            "UP011",
            "UP012",
            "UP014",
            "UP017",
            "UP018",
            "UP019",
            "UP020",
            "UP021",
            "UP022",
            "UP023",
            "UP024",
            "UP025",
            "UP026",
            "UP028",
            "UP029",
            "UP030",
            "UP031",
            "UP032",
            "UP033",
            "UP034",
            "UP035",
            "UP036",
            "UP037",
            "UP039",
            "UP040",
            "UP041",
            "UP043",
            "UP044",
            "UP045",
            "UP046",
            "UP047",
            "UP049",
            "UP050",
            "FURB105",
            "FURB122",
            "FURB129",
            "FURB132",
            "FURB136",
            "FURB157",
            "FURB161",
            "FURB162",
            "FURB163",
            "FURB166",
            "FURB167",
            "FURB168",
            "FURB169",
            "FURB177",
            "FURB181",
            "FURB188",
            "FURB192",
            "RUF007",
            "RUF008",
            "RUF009",
            "RUF010",
            "RUF012",
            "RUF013",
            "RUF015",
            "RUF016",
            "RUF017",
            "RUF018",
            "RUF019",
            "RUF020",
            "RUF022",
            "RUF023",
            "RUF024",
            "RUF026",
            "RUF028",
            "RUF030",
            "RUF032",
            "RUF033",
            "RUF034",
            "RUF040",
            "RUF041",
            "RUF046",
            "RUF048",
            "RUF049",
            "RUF051",
            "RUF053",
            "RUF057",
            "RUF058",
            "RUF059",
            "RUF063",
            "RUF068",
            "RUF100",
            "RUF101",
            "RUF200",
            "TRY002",
            "TRY004",
            "TRY201",
            "TRY203",
            "TRY401",
        ]
        ```

## flake8-2020 (YTT)

- [`sys-version-slice3`](rules/sys-version-slice3.md) (`YTT101`)
- [`sys-version2`](rules/sys-version2.md) (`YTT102`)
- [`sys-version-cmp-str3`](rules/sys-version-cmp-str3.md) (`YTT103`)
- [`sys-version-info0-eq3`](rules/sys-version-info0-eq3.md) (`YTT201`)
- [`six-py3`](rules/six-py3.md) (`YTT202`)
- [`sys-version-info1-cmp-int`](rules/sys-version-info1-cmp-int.md) (`YTT203`)
- [`sys-version-info-minor-cmp-int`](rules/sys-version-info-minor-cmp-int.md) (`YTT204`)
- [`sys-version0`](rules/sys-version0.md) (`YTT301`)
- [`sys-version-cmp-str10`](rules/sys-version-cmp-str10.md) (`YTT302`)
- [`sys-version-slice1`](rules/sys-version-slice1.md) (`YTT303`)

## flake8-async (ASYNC)

- [`cancel-scope-no-checkpoint`](rules/cancel-scope-no-checkpoint.md) (`ASYNC100`)
- [`trio-call-not-awaited`](rules/trio-call-not-awaited.md) (`ASYNC105`)
- [`async-zero-sleep`](rules/async-zero-sleep.md) (`ASYNC115`)
- [`long-sleep-not-forever`](rules/long-sleep-not-forever.md) (`ASYNC116`)
- [`blocking-http-call-in-async-function`](rules/blocking-http-call-in-async-function.md) (`ASYNC210`)
- [`create-subprocess-in-async-function`](rules/create-subprocess-in-async-function.md) (`ASYNC220`)
- [`run-process-in-async-function`](rules/run-process-in-async-function.md) (`ASYNC221`)
- [`wait-for-process-in-async-function`](rules/wait-for-process-in-async-function.md) (`ASYNC222`)
- [`blocking-open-call-in-async-function`](rules/blocking-open-call-in-async-function.md) (`ASYNC230`)
- [`blocking-sleep-in-async-function`](rules/blocking-sleep-in-async-function.md) (`ASYNC251`)

## flake8-bandit (S)

- [`exec`](rules/exec.md) (`S102`)
- [`try-except-pass`](rules/try-except-pass.md) (`S110`)
- [`try-except-continue`](rules/try-except-continue.md) (`S112`)

## flake8-blind-except (BLE)

- [`catch-exception-or-base-exception`](rules/catch-exception-or-base-exception.md) (`BLE001`)

## flake8-bugbear (B)

- [`unary-prefix-increment-decrement`](rules/unary-prefix-increment-decrement.md) (`B002`)
- [`assignment-to-os-environ`](rules/assignment-to-os-environ.md) (`B003`)
- [`unreliable-callable-check`](rules/unreliable-callable-check.md) (`B004`)
- [`strip-with-duplicate-characters`](rules/strip-with-duplicate-characters.md) (`B005`)
- [`mutable-parameter-default`](rules/mutable-parameter-default.md) (`B006`)
- [`function-call-in-parameter-default`](rules/function-call-in-parameter-default.md) (`B008`)
- [`getattr-with-constant`](rules/getattr-with-constant.md) (`B009`)
- [`setattr-with-constant`](rules/setattr-with-constant.md) (`B010`)
- [`jump-statement-in-finally`](rules/jump-statement-in-finally.md) (`B012`)
- [`redundant-tuple-in-exception-handler`](rules/redundant-tuple-in-exception-handler.md) (`B013`)
- [`duplicate-handler-exception`](rules/duplicate-handler-exception.md) (`B014`)
- [`useless-comparison`](rules/useless-comparison.md) (`B015`)
- [`raise-literal`](rules/raise-literal.md) (`B016`)
- [`assert-raises-exception-or-base-exception`](rules/assert-raises-exception-or-base-exception.md) (`B017`)
- [`useless-expression`](rules/useless-expression.md) (`B018`)
- [`cached-instance-method`](rules/cached-instance-method.md) (`B019`)
- [`loop-variable-overrides-iterator`](rules/loop-variable-overrides-iterator.md) (`B020`)
- [`f-string-docstring`](rules/f-string-docstring.md) (`B021`)
- [`useless-contextlib-suppress`](rules/useless-contextlib-suppress.md) (`B022`)
- [`function-uses-loop-variable`](rules/function-uses-loop-variable.md) (`B023`)
- [`duplicate-try-block-exception`](rules/duplicate-try-block-exception.md) (`B025`)
- [`star-arg-after-keyword`](rules/star-arg-after-keyword.md) (`B026`)
- [`except-with-empty-tuple`](rules/except-with-empty-tuple.md) (`B029`)
- [`except-with-non-exception-classes`](rules/except-with-non-exception-classes.md) (`B030`)
- [`reuse-of-groupby-generator`](rules/reuse-of-groupby-generator.md) (`B031`)
- [`unintentional-type-annotation`](rules/unintentional-type-annotation.md) (`B032`)
- [`duplicate-value`](rules/duplicate-value.md) (`B033`)
- [`static-key-dict-comprehension`](rules/static-key-dict-comprehension.md) (`B035`)
- [`mutable-contextvar-default`](rules/mutable-contextvar-default.md) (`B039`)

## flake8-comprehensions (C4)

- [`unnecessary-generator-list`](rules/unnecessary-generator-list.md) (`C400`)
- [`unnecessary-generator-set`](rules/unnecessary-generator-set.md) (`C401`)
- [`unnecessary-generator-dict`](rules/unnecessary-generator-dict.md) (`C402`)
- [`unnecessary-list-comprehension-set`](rules/unnecessary-list-comprehension-set.md) (`C403`)
- [`unnecessary-list-comprehension-dict`](rules/unnecessary-list-comprehension-dict.md) (`C404`)
- [`unnecessary-literal-set`](rules/unnecessary-literal-set.md) (`C405`)
- [`unnecessary-literal-dict`](rules/unnecessary-literal-dict.md) (`C406`)
- [`unnecessary-collection-call`](rules/unnecessary-collection-call.md) (`C408`)
- [`unnecessary-literal-within-tuple-call`](rules/unnecessary-literal-within-tuple-call.md) (`C409`)
- [`unnecessary-literal-within-list-call`](rules/unnecessary-literal-within-list-call.md) (`C410`)
- [`unnecessary-list-call`](rules/unnecessary-list-call.md) (`C411`)
- [`unnecessary-list-call-around-sorted`](rules/unnecessary-list-call-around-sorted.md) (`C413`)
- [`unnecessary-double-cast-or-process`](rules/unnecessary-double-cast-or-process.md) (`C414`)
- [`unnecessary-subscript-reversal`](rules/unnecessary-subscript-reversal.md) (`C415`)
- [`unnecessary-map`](rules/unnecessary-map.md) (`C417`)
- [`unnecessary-literal-within-dict-call`](rules/unnecessary-literal-within-dict-call.md) (`C418`)
- [`unnecessary-comprehension-in-any-or-all`](rules/unnecessary-comprehension-in-any-or-all.md) (`C419`)

## flake8-datetimez (DTZ)

- [`call-datetime-today`](rules/call-datetime-today.md) (`DTZ002`)
- [`call-datetime-utcnow`](rules/call-datetime-utcnow.md) (`DTZ003`)
- [`call-datetime-utcfromtimestamp`](rules/call-datetime-utcfromtimestamp.md) (`DTZ004`)

## flake8-debugger (T10)

- [`debugger`](rules/debugger.md) (`T100`)

## flake8-executable (EXE)

- [`non-executable-file-with-shebang`](rules/non-executable-file-with-shebang.md) (`EXE001`)
- [`executable-file-without-shebang`](rules/executable-file-without-shebang.md) (`EXE002`)
- [`shebang-leading-whitespace`](rules/shebang-leading-whitespace.md) (`EXE004`)
- [`shebang-not-first-line`](rules/shebang-not-first-line.md) (`EXE005`)

## flake8-future-annotations (FA)

- [`future-rewritable-type-annotation`](rules/future-rewritable-type-annotation.md) (`FA100`)
- [`future-required-type-annotation`](rules/future-required-type-annotation.md) (`FA102`)

## flake8-gettext (INT)

- [`f-string-in-gettext-call`](rules/f-string-in-gettext-call.md) (`INT001`)
- [`str-format-in-gettext-call`](rules/str-format-in-gettext-call.md) (`INT002`)
- [`printf-in-gettext-call`](rules/printf-in-gettext-call.md) (`INT003`)

## flake8-implicit-str-concat (ISC)

- [`implicit-string-concatenation-in-collection-literal`](rules/implicit-string-concatenation-in-collection-literal.md) (`ISC004`)

## flake8-logging (LOG)

- [`direct-logger-instantiation`](rules/direct-logger-instantiation.md) (`LOG001`)
- [`file-path-as-logger-name`](rules/file-path-as-logger-name.md) (`LOG002`)
- [`logging-warn-constant`](rules/logging-warn-constant.md) (`LOG009`)
- [`logging-exc-info-outside-except-handler`](rules/logging-exc-info-outside-except-handler.md) (`LOG014`)
- [`root-logger-call`](rules/root-logger-call.md) (`LOG015`)

## flake8-logging-format (G)

- [`logging-warn`](rules/logging-warn.md) (`G010`)
- [`logging-extra-attr-clash`](rules/logging-extra-attr-clash.md) (`G101`)
- [`logging-error-with-exc-info`](rules/logging-error-with-exc-info.md) (`G201`)
- [`logging-redundant-exc-info`](rules/logging-redundant-exc-info.md) (`G202`)

## flake8-pie (PIE)

- [`unnecessary-placeholder`](rules/unnecessary-placeholder.md) (`PIE790`)
- [`duplicate-class-field-definition`](rules/duplicate-class-field-definition.md) (`PIE794`)
- [`non-unique-enums`](rules/non-unique-enums.md) (`PIE796`)
- [`unnecessary-spread`](rules/unnecessary-spread.md) (`PIE800`)
- [`unnecessary-dict-kwargs`](rules/unnecessary-dict-kwargs.md) (`PIE804`)
- [`reimplemented-container-builtin`](rules/reimplemented-container-builtin.md) (`PIE807`)
- [`unnecessary-range-start`](rules/unnecessary-range-start.md) (`PIE808`)
- [`multiple-starts-ends-with`](rules/multiple-starts-ends-with.md) (`PIE810`)

## flake8-pyi (PYI)

- [`public-type-var-in-stub`](rules/public-type-var-in-stub.md) (`PYI001`)
- [`complex-if-statement-in-stub`](rules/complex-if-statement-in-stub.md) (`PYI002`)
- [`unrecognized-version-info-check-in-stub`](rules/unrecognized-version-info-check-in-stub.md) (`PYI003`)
- [`patch-version-comparison-in-stub`](rules/patch-version-comparison-in-stub.md) (`PYI004`)
- [`wrong-tuple-length-version-comparison-in-stub`](rules/wrong-tuple-length-version-comparison-in-stub.md) (`PYI005`)
- [`bad-version-info-comparison`](rules/bad-version-info-comparison.md) (`PYI006`)
- [`unrecognized-platform-check-in-stub`](rules/unrecognized-platform-check-in-stub.md) (`PYI007`)
- [`unrecognized-platform-name-in-stub`](rules/unrecognized-platform-name-in-stub.md) (`PYI008`)
- [`pass-statement-stub-body`](rules/pass-statement-stub-body.md) (`PYI009`)
- [`non-empty-stub-body`](rules/non-empty-stub-body.md) (`PYI010`)
- [`pass-in-stub-class-body`](rules/pass-in-stub-class-body.md) (`PYI012`)
- [`ellipsis-in-non-empty-class-body`](rules/ellipsis-in-non-empty-class-body.md) (`PYI013`)
- [`assignment-default-in-stub`](rules/assignment-default-in-stub.md) (`PYI015`)
- [`duplicate-union-member`](rules/duplicate-union-member.md) (`PYI016`)
- [`complex-assignment-in-stub`](rules/complex-assignment-in-stub.md) (`PYI017`)
- [`unused-private-type-var`](rules/unused-private-type-var.md) (`PYI018`)
- [`custom-type-var-for-self`](rules/custom-type-var-for-self.md) (`PYI019`)
- [`quoted-annotation-in-stub`](rules/quoted-annotation-in-stub.md) (`PYI020`)
- [`unaliased-collections-abc-set-import`](rules/unaliased-collections-abc-set-import.md) (`PYI025`)
- [`unannotated-type-alias-in-stub`](rules/unannotated-type-alias-in-stub.md) (`PYI026`)
- [`str-or-repr-defined-in-stub`](rules/str-or-repr-defined-in-stub.md) (`PYI029`)
- [`unnecessary-literal-union`](rules/unnecessary-literal-union.md) (`PYI030`)
- [`any-eq-ne-annotation`](rules/any-eq-ne-annotation.md) (`PYI032`)
- [`legacy-type-comment`](rules/legacy-type-comment.md) (`PYI033`)
- [`non-self-return-type`](rules/non-self-return-type.md) (`PYI034`)
- [`unassigned-special-variable-in-stub`](rules/unassigned-special-variable-in-stub.md) (`PYI035`)
- [`bad-exit-annotation`](rules/bad-exit-annotation.md) (`PYI036`)
- [`redundant-numeric-union`](rules/redundant-numeric-union.md) (`PYI041`)
- [`snake-case-type-alias`](rules/snake-case-type-alias.md) (`PYI042`)
- [`t-suffixed-type-alias`](rules/t-suffixed-type-alias.md) (`PYI043`)
- [`future-annotations-in-stub`](rules/future-annotations-in-stub.md) (`PYI044`)
- [`iter-method-return-iterable`](rules/iter-method-return-iterable.md) (`PYI045`)
- [`unused-private-protocol`](rules/unused-private-protocol.md) (`PYI046`)
- [`unused-private-type-alias`](rules/unused-private-type-alias.md) (`PYI047`)
- [`stub-body-multiple-statements`](rules/stub-body-multiple-statements.md) (`PYI048`)
- [`unused-private-typed-dict`](rules/unused-private-typed-dict.md) (`PYI049`)
- [`parameter-annotated-with-no-return`](rules/parameter-annotated-with-no-return.md) (`PYI050`)
- [`unannotated-assignment-in-stub`](rules/unannotated-assignment-in-stub.md) (`PYI052`)
- [`unnecessary-type-union`](rules/unnecessary-type-union.md) (`PYI055`)
- [`deprecated-byte-string-type`](rules/deprecated-byte-string-type.md) (`PYI057`)
- [`iter-method-with-generator-return-annotation`](rules/iter-method-with-generator-return-annotation.md) (`PYI058`)
- [`generic-not-last-base-class`](rules/generic-not-last-base-class.md) (`PYI059`)
- [`redundant-none-literal`](rules/redundant-none-literal.md) (`PYI061`)
- [`duplicate-literal-member`](rules/duplicate-literal-member.md) (`PYI062`)
- [`pep484-style-positional-only-parameter`](rules/pep484-style-positional-only-parameter.md) (`PYI063`)
- [`redundant-final-literal`](rules/redundant-final-literal.md) (`PYI064`)
- [`bad-version-info-order`](rules/bad-version-info-order.md) (`PYI066`)

## flake8-pytest-style (PT)

- [`pytest-raises-without-exception`](rules/pytest-raises-without-exception.md) (`PT010`)
- [`pytest-duplicate-parametrize-test-cases`](rules/pytest-duplicate-parametrize-test-cases.md) (`PT014`)
- [`pytest-deprecated-yield-fixture`](rules/pytest-deprecated-yield-fixture.md) (`PT020`)
- [`pytest-erroneous-use-fixtures-on-fixture`](rules/pytest-erroneous-use-fixtures-on-fixture.md) (`PT025`)
- [`pytest-use-fixtures-without-arguments`](rules/pytest-use-fixtures-without-arguments.md) (`PT026`)
- [`pytest-warns-with-multiple-statements`](rules/pytest-warns-with-multiple-statements.md) (`PT031`)

## flake8-return (RET)

- [`unnecessary-return-none`](rules/unnecessary-return-none.md) (`RET501`)

## flake8-simplify (SIM)

- [`duplicate-isinstance-call`](rules/duplicate-isinstance-call.md) (`SIM101`)
- [`collapsible-if`](rules/collapsible-if.md) (`SIM102`)
- [`needless-bool`](rules/needless-bool.md) (`SIM103`)
- [`return-in-try-except-finally`](rules/return-in-try-except-finally.md) (`SIM107`)
- [`manual-loop-counter`](rules/manual-loop-counter.md) (`SIM113`)
- [`if-with-identical-branches`](rules/if-with-identical-branches.md) (`SIM114`)
- [`open-file-without-context-manager`](rules/open-file-without-context-manager.md) (`SIM115`)
- [`multiple-with-statements`](rules/multiple-with-statements.md) (`SIM117`)
- [`in-dict-keys`](rules/in-dict-keys.md) (`SIM118`)
- [`negate-equal-op`](rules/negate-equal-op.md) (`SIM201`)
- [`negate-not-equal-op`](rules/negate-not-equal-op.md) (`SIM202`)
- [`double-negation`](rules/double-negation.md) (`SIM208`)
- [`if-expr-with-true-false`](rules/if-expr-with-true-false.md) (`SIM210`)
- [`if-expr-with-false-true`](rules/if-expr-with-false-true.md) (`SIM211`)
- [`expr-and-not-expr`](rules/expr-and-not-expr.md) (`SIM220`)
- [`expr-or-not-expr`](rules/expr-or-not-expr.md) (`SIM221`)
- [`expr-or-true`](rules/expr-or-true.md) (`SIM222`)
- [`expr-and-false`](rules/expr-and-false.md) (`SIM223`)
- [`if-else-block-instead-of-dict-get`](rules/if-else-block-instead-of-dict-get.md) (`SIM401`)
- [`split-static-string`](rules/split-static-string.md) (`SIM905`)
- [`zip-dict-keys-and-values`](rules/zip-dict-keys-and-values.md) (`SIM911`)

## flake8-type-checking (TC)

- [`runtime-import-in-type-checking-block`](rules/runtime-import-in-type-checking-block.md) (`TC004`)
- [`empty-type-checking-block`](rules/empty-type-checking-block.md) (`TC005`)
- [`unquoted-type-alias`](rules/unquoted-type-alias.md) (`TC007`)
- [`runtime-string-union`](rules/runtime-string-union.md) (`TC010`)

## flake8-use-pathlib (PTH)

- [`py-path`](rules/py-path.md) (`PTH124`)
- [`invalid-pathlib-with-suffix`](rules/invalid-pathlib-with-suffix.md) (`PTH210`)

## flynt (FLY)

- [`unnecessary-str-join`](rules/unnecessary-str-join.md) (`FLY002`)

## isort (I)

- [`unsorted-imports`](rules/unsorted-imports.md) (`I001`)

## pep8-naming (N)

- [`invalid-module-name`](rules/invalid-module-name.md) (`N999`)

## Perflint (PERF)

- [`unnecessary-list-cast`](rules/unnecessary-list-cast.md) (`PERF101`)
- [`incorrect-dict-iterator`](rules/incorrect-dict-iterator.md) (`PERF102`)
- [`manual-list-copy`](rules/manual-list-copy.md) (`PERF402`)

## pycodestyle (E, W)

- [`bare-except`](rules/bare-except.md) (`E722`)
- [`io-error`](rules/io-error.md) (`E902`)
- [`invalid-escape-sequence`](rules/invalid-escape-sequence.md) (`W605`)

## pydocstyle (D)

- [`empty-docstring`](rules/empty-docstring.md) (`D419`)

## Pyflakes (F)

- [`unused-import`](rules/unused-import.md) (`F401`)
- [`import-shadowed-by-loop-var`](rules/import-shadowed-by-loop-var.md) (`F402`)
- [`late-future-import`](rules/late-future-import.md) (`F404`)
- [`non-module-level-star-import`](rules/non-module-level-star-import.md) (`F406`)
- [`future-feature-not-defined`](rules/future-feature-not-defined.md) (`F407`)
- [`percent-format-invalid-syntax`](rules/percent-format-invalid-syntax.md) (`F501`)
- [`percent-format-expected-mapping`](rules/percent-format-expected-mapping.md) (`F502`)
- [`percent-format-expected-sequence`](rules/percent-format-expected-sequence.md) (`F503`)
- [`percent-format-unused-named-arguments`](rules/percent-format-unused-named-arguments.md) (`F504`)
- [`percent-format-missing-argument`](rules/percent-format-missing-argument.md) (`F505`)
- [`percent-format-mixed-positional-and-named`](rules/percent-format-mixed-positional-and-named.md) (`F506`)
- [`percent-format-positional-count-mismatch`](rules/percent-format-positional-count-mismatch.md) (`F507`)
- [`percent-format-star-requires-sequence`](rules/percent-format-star-requires-sequence.md) (`F508`)
- [`percent-format-unsupported-format-character`](rules/percent-format-unsupported-format-character.md) (`F509`)
- [`str-format-invalid-syntax`](rules/str-format-invalid-syntax.md) (`F521`)
- [`str-format-unused-keyword-arguments`](rules/str-format-unused-keyword-arguments.md) (`F522`)
- [`str-format-unused-positional-arguments`](rules/str-format-unused-positional-arguments.md) (`F523`)
- [`str-format-missing-arguments`](rules/str-format-missing-arguments.md) (`F524`)
- [`str-format-mixed-placeholder-numbering`](rules/str-format-mixed-placeholder-numbering.md) (`F525`)
- [`f-string-missing-placeholders`](rules/f-string-missing-placeholders.md) (`F541`)
- [`multi-value-repeated-key-literal`](rules/multi-value-repeated-key-literal.md) (`F601`)
- [`multi-value-repeated-key-variable`](rules/multi-value-repeated-key-variable.md) (`F602`)
- [`expressions-in-star-assignment`](rules/expressions-in-star-assignment.md) (`F621`)
- [`multiple-starred-expressions`](rules/multiple-starred-expressions.md) (`F622`)
- [`assert-tuple`](rules/assert-tuple.md) (`F631`)
- [`is-literal`](rules/is-literal.md) (`F632`)
- [`invalid-print-syntax`](rules/invalid-print-syntax.md) (`F633`)
- [`if-tuple`](rules/if-tuple.md) (`F634`)
- [`break-outside-loop`](rules/break-outside-loop.md) (`F701`)
- [`continue-outside-loop`](rules/continue-outside-loop.md) (`F702`)
- [`yield-outside-function`](rules/yield-outside-function.md) (`F704`)
- [`return-outside-function`](rules/return-outside-function.md) (`F706`)
- [`default-except-not-last`](rules/default-except-not-last.md) (`F707`)
- [`redefined-while-unused`](rules/redefined-while-unused.md) (`F811`)
- [`undefined-name`](rules/undefined-name.md) (`F821`)
- [`undefined-export`](rules/undefined-export.md) (`F822`)
- [`undefined-local`](rules/undefined-local.md) (`F823`)
- [`unused-variable`](rules/unused-variable.md) (`F841`)
- [`unused-annotation`](rules/unused-annotation.md) (`F842`)
- [`raise-not-implemented`](rules/raise-not-implemented.md) (`F901`)

## pygrep-hooks (PGH)

- [`invalid-mock-access`](rules/invalid-mock-access.md) (`PGH005`)

## Pylint (PL)

- [`type-name-incorrect-variance`](rules/type-name-incorrect-variance.md) (`PLC0105`)
- [`type-bivariance`](rules/type-bivariance.md) (`PLC0131`)
- [`type-param-name-mismatch`](rules/type-param-name-mismatch.md) (`PLC0132`)
- [`single-string-slots`](rules/single-string-slots.md) (`PLC0205`)
- [`dict-index-missing-items`](rules/dict-index-missing-items.md) (`PLC0206`)
- [`iteration-over-set`](rules/iteration-over-set.md) (`PLC0208`)
- [`useless-import-alias`](rules/useless-import-alias.md) (`PLC0414`)
- [`unnecessary-direct-lambda-call`](rules/unnecessary-direct-lambda-call.md) (`PLC3002`)
- [`yield-in-init`](rules/yield-in-init.md) (`PLE0100`)
- [`return-in-init`](rules/return-in-init.md) (`PLE0101`)
- [`nonlocal-and-global`](rules/nonlocal-and-global.md) (`PLE0115`)
- [`continue-in-finally`](rules/continue-in-finally.md) (`PLE0116`)
- [`nonlocal-without-binding`](rules/nonlocal-without-binding.md) (`PLE0117`)
- [`load-before-global-declaration`](rules/load-before-global-declaration.md) (`PLE0118`)
- [`invalid-length-return-type`](rules/invalid-length-return-type.md) (`PLE0303`)
- [`invalid-bool-return-type`](rules/invalid-bool-return-type.md) (`PLE0304`)
- [`invalid-index-return-type`](rules/invalid-index-return-type.md) (`PLE0305`)
- [`invalid-str-return-type`](rules/invalid-str-return-type.md) (`PLE0307`)
- [`invalid-bytes-return-type`](rules/invalid-bytes-return-type.md) (`PLE0308`)
- [`invalid-hash-return-type`](rules/invalid-hash-return-type.md) (`PLE0309`)
- [`invalid-all-object`](rules/invalid-all-object.md) (`PLE0604`)
- [`invalid-all-format`](rules/invalid-all-format.md) (`PLE0605`)
- [`potential-index-error`](rules/potential-index-error.md) (`PLE0643`)
- [`misplaced-bare-raise`](rules/misplaced-bare-raise.md) (`PLE0704`)
- [`repeated-keyword-argument`](rules/repeated-keyword-argument.md) (`PLE1132`)
- [`await-outside-async`](rules/await-outside-async.md) (`PLE1142`)
- [`logging-too-many-arguments`](rules/logging-too-many-arguments.md) (`PLE1205`)
- [`logging-too-few-arguments`](rules/logging-too-few-arguments.md) (`PLE1206`)
- [`bad-string-format-character`](rules/bad-string-format-character.md) (`PLE1300`)
- [`bad-string-format-type`](rules/bad-string-format-type.md) (`PLE1307`)
- [`bad-str-strip-call`](rules/bad-str-strip-call.md) (`PLE1310`)
- [`invalid-getenv-key`](rules/invalid-getenv-key.md) (`PLE1507`)
- [`singledispatch-method`](rules/singledispatch-method.md) (`PLE1519`)
- [`singledispatchmethod-function`](rules/singledispatchmethod-function.md) (`PLE1520`)
- [`yield-from-in-async-function`](rules/yield-from-in-async-function.md) (`PLE1700`)
- [`bidirectional-unicode`](rules/bidirectional-unicode.md) (`PLE2502`)
- [`unescaped-backspace-character`](rules/unescaped-backspace-character.md) (`PLE2510`)
- [`unescaped-substitute-character`](rules/unescaped-substitute-character.md) (`PLE2512`)
- [`unescaped-escape-character`](rules/unescaped-escape-character.md) (`PLE2513`)
- [`unescaped-null-character`](rules/unescaped-null-character.md) (`PLE2514`)
- [`unescaped-zero-width-space-character`](rules/unescaped-zero-width-space-character.md) (`PLE2515`)
- [`comparison-with-itself`](rules/comparison-with-itself.md) (`PLR0124`)
- [`comparison-of-constant`](rules/comparison-of-constant.md) (`PLR0133`)
- [`property-with-parameters`](rules/property-with-parameters.md) (`PLR0206`)
- [`manual-from-import`](rules/manual-from-import.md) (`PLR0402`)
- [`redefined-parameter-from-local`](rules/redefined-parameter-from-local.md) (`PLR1704`)
- [`raise-stop-iteration-in-generator`](rules/raise-stop-iteration-in-generator.md) (`PLR1708`)
- [`useless-return`](rules/useless-return.md) (`PLR1711`)
- [`boolean-chained-comparison`](rules/boolean-chained-comparison.md) (`PLR1716`)
- [`sys-exit-alias`](rules/sys-exit-alias.md) (`PLR1722`)
- [`if-stmt-min-max`](rules/if-stmt-min-max.md) (`PLR1730`)
- [`unnecessary-dict-index-lookup`](rules/unnecessary-dict-index-lookup.md) (`PLR1733`)
- [`unnecessary-list-index-lookup`](rules/unnecessary-list-index-lookup.md) (`PLR1736`)
- [`empty-comment`](rules/empty-comment.md) (`PLR2044`)
- [`useless-else-on-loop`](rules/useless-else-on-loop.md) (`PLW0120`)
- [`self-assigning-variable`](rules/self-assigning-variable.md) (`PLW0127`)
- [`redeclared-assigned-name`](rules/redeclared-assigned-name.md) (`PLW0128`)
- [`assert-string-literal`](rules/assert-string-literal.md) (`PLW0129`)
- [`named-expr-without-context`](rules/named-expr-without-context.md) (`PLW0131`)
- [`useless-exception-statement`](rules/useless-exception-statement.md) (`PLW0133`)
- [`nan-comparison`](rules/nan-comparison.md) (`PLW0177`)
- [`bad-staticmethod-parameter`](rules/bad-staticmethod-parameter.md) (`PLW0211`)
- [`super-without-brackets`](rules/super-without-brackets.md) (`PLW0245`)
- [`import-self`](rules/import-self.md) (`PLW0406`)
- [`global-variable-not-assigned`](rules/global-variable-not-assigned.md) (`PLW0602`)
- [`global-at-module-level`](rules/global-at-module-level.md) (`PLW0604`)
- [`self-or-cls-assignment`](rules/self-or-cls-assignment.md) (`PLW0642`)
- [`binary-op-exception`](rules/binary-op-exception.md) (`PLW0711`)
- [`bad-open-mode`](rules/bad-open-mode.md) (`PLW1501`)
- [`shallow-copy-environ`](rules/shallow-copy-environ.md) (`PLW1507`)
- [`invalid-envvar-default`](rules/invalid-envvar-default.md) (`PLW1508`)
- [`subprocess-popen-preexec-fn`](rules/subprocess-popen-preexec-fn.md) (`PLW1509`)
- [`subprocess-run-without-check`](rules/subprocess-run-without-check.md) (`PLW1510`)
- [`useless-with-lock`](rules/useless-with-lock.md) (`PLW2101`)

## pyupgrade (UP)

- [`useless-metaclass-type`](rules/useless-metaclass-type.md) (`UP001`)
- [`type-of-primitive`](rules/type-of-primitive.md) (`UP003`)
- [`useless-object-inheritance`](rules/useless-object-inheritance.md) (`UP004`)
- [`deprecated-unittest-alias`](rules/deprecated-unittest-alias.md) (`UP005`)
- [`non-pep585-annotation`](rules/non-pep585-annotation.md) (`UP006`)
- [`non-pep604-annotation-union`](rules/non-pep604-annotation-union.md) (`UP007`)
- [`redundant-super-arguments`](rules/redundant-super-arguments.md) (`UP008`)
- [`utf8-encoding-declaration`](rules/utf8-encoding-declaration.md) (`UP009`)
- [`unnecessary-future-import`](rules/unnecessary-future-import.md) (`UP010`)
- [`lru-cache-call-without-arguments`](rules/lru-cache-call-without-arguments.md) (`UP011`)
- [`unnecessary-encode-utf8`](rules/unnecessary-encode-utf8.md) (`UP012`)
- [`functional-named-tuple`](rules/functional-named-tuple.md) (`UP014`)
- [`datetime-timezone-utc`](rules/datetime-timezone-utc.md) (`UP017`)
- [`unnecessary-literal-constructor`](rules/unnecessary-literal-constructor.md) (`UP018`)
- [`typing-text-str-alias`](rules/typing-text-str-alias.md) (`UP019`)
- [`open-alias`](rules/open-alias.md) (`UP020`)
- [`subprocess-run-with-universal-newlines`](rules/subprocess-run-with-universal-newlines.md) (`UP021`)
- [`subprocess-run-with-piped-stdout-and-stderr`](rules/subprocess-run-with-piped-stdout-and-stderr.md) (`UP022`)
- [`deprecated-c-element-tree`](rules/deprecated-c-element-tree.md) (`UP023`)
- [`os-error-alias`](rules/os-error-alias.md) (`UP024`)
- [`unicode-kind-prefix`](rules/unicode-kind-prefix.md) (`UP025`)
- [`deprecated-mock-import`](rules/deprecated-mock-import.md) (`UP026`)
- [`yield-in-for-loop`](rules/yield-in-for-loop.md) (`UP028`)
- [`unnecessary-builtin-import`](rules/unnecessary-builtin-import.md) (`UP029`)
- [`unnecessary-positional-str-format-indices`](rules/unnecessary-positional-str-format-indices.md) (`UP030`)
- [`printf-string-formatting`](rules/printf-string-formatting.md) (`UP031`)
- [`str-format`](rules/str-format.md) (`UP032`)
- [`lru-cache-with-maxsize-none`](rules/lru-cache-with-maxsize-none.md) (`UP033`)
- [`extraneous-parentheses`](rules/extraneous-parentheses.md) (`UP034`)
- [`deprecated-import`](rules/deprecated-import.md) (`UP035`)
- [`outdated-version-block`](rules/outdated-version-block.md) (`UP036`)
- [`quoted-annotation`](rules/quoted-annotation.md) (`UP037`)
- [`unnecessary-class-parentheses`](rules/unnecessary-class-parentheses.md) (`UP039`)
- [`non-pep695-type-alias`](rules/non-pep695-type-alias.md) (`UP040`)
- [`timeout-error-alias`](rules/timeout-error-alias.md) (`UP041`)
- [`unnecessary-default-type-arguments`](rules/unnecessary-default-type-arguments.md) (`UP043`)
- [`non-pep646-unpack`](rules/non-pep646-unpack.md) (`UP044`)
- [`non-pep604-annotation-optional`](rules/non-pep604-annotation-optional.md) (`UP045`)
- [`non-pep695-generic-class`](rules/non-pep695-generic-class.md) (`UP046`)
- [`non-pep695-generic-function`](rules/non-pep695-generic-function.md) (`UP047`)
- [`private-type-parameter`](rules/private-type-parameter.md) (`UP049`)
- [`useless-class-metaclass-type`](rules/useless-class-metaclass-type.md) (`UP050`)

## refurb (FURB)

- [`print-empty-string`](rules/print-empty-string.md) (`FURB105`)
- [`for-loop-writes`](rules/for-loop-writes.md) (`FURB122`)
- [`readlines-in-for`](rules/readlines-in-for.md) (`FURB129`)
- [`check-and-remove-from-set`](rules/check-and-remove-from-set.md) (`FURB132`)
- [`if-expr-min-max`](rules/if-expr-min-max.md) (`FURB136`)
- [`verbose-decimal-constructor`](rules/verbose-decimal-constructor.md) (`FURB157`)
- [`bit-count`](rules/bit-count.md) (`FURB161`)
- [`fromisoformat-replace-z`](rules/fromisoformat-replace-z.md) (`FURB162`)
- [`redundant-log-base`](rules/redundant-log-base.md) (`FURB163`)
- [`int-on-sliced-str`](rules/int-on-sliced-str.md) (`FURB166`)
- [`regex-flag-alias`](rules/regex-flag-alias.md) (`FURB167`)
- [`isinstance-type-none`](rules/isinstance-type-none.md) (`FURB168`)
- [`type-none-comparison`](rules/type-none-comparison.md) (`FURB169`)
- [`implicit-cwd`](rules/implicit-cwd.md) (`FURB177`)
- [`hashlib-digest-hex`](rules/hashlib-digest-hex.md) (`FURB181`)
- [`slice-to-remove-prefix-or-suffix`](rules/slice-to-remove-prefix-or-suffix.md) (`FURB188`)
- [`sorted-min-max`](rules/sorted-min-max.md) (`FURB192`)

## Ruff 전용 규칙 (RUF)

- [`zip-instead-of-pairwise`](rules/zip-instead-of-pairwise.md) (`RUF007`)
- [`mutable-dataclass-field-default`](rules/mutable-dataclass-field-default.md) (`RUF008`)
- [`function-call-in-dataclass-field-default`](rules/function-call-in-dataclass-field-default.md) (`RUF009`)
- [`explicit-f-string-type-conversion`](rules/explicit-f-string-type-conversion.md) (`RUF010`)
- [`mutable-class-default`](rules/mutable-class-default.md) (`RUF012`)
- [`implicit-optional`](rules/implicit-optional.md) (`RUF013`)
- [`unnecessary-iterable-allocation-for-first-element`](rules/unnecessary-iterable-allocation-for-first-element.md) (`RUF015`)
- [`invalid-index-type`](rules/invalid-index-type.md) (`RUF016`)
- [`quadratic-list-summation`](rules/quadratic-list-summation.md) (`RUF017`)
- [`assignment-in-assert`](rules/assignment-in-assert.md) (`RUF018`)
- [`unnecessary-key-check`](rules/unnecessary-key-check.md) (`RUF019`)
- [`never-union`](rules/never-union.md) (`RUF020`)
- [`unsorted-dunder-all`](rules/unsorted-dunder-all.md) (`RUF022`)
- [`unsorted-dunder-slots`](rules/unsorted-dunder-slots.md) (`RUF023`)
- [`mutable-fromkeys-value`](rules/mutable-fromkeys-value.md) (`RUF024`)
- [`default-factory-kwarg`](rules/default-factory-kwarg.md) (`RUF026`)
- [`invalid-formatter-suppression-comment`](rules/invalid-formatter-suppression-comment.md) (`RUF028`)
- [`assert-with-print-message`](rules/assert-with-print-message.md) (`RUF030`)
- [`decimal-from-float-literal`](rules/decimal-from-float-literal.md) (`RUF032`)
- [`post-init-default`](rules/post-init-default.md) (`RUF033`)
- [`if-expr-with-identical-branches`](rules/if-expr-with-identical-branches.md) (`RUF034`)
- [`non-string-literal-as-assert-message`](rules/non-string-literal-as-assert-message.md) (`RUF040`)
- [`unnecessary-nested-literal`](rules/unnecessary-nested-literal.md) (`RUF041`)
- [`unnecessary-cast-to-int`](rules/unnecessary-cast-to-int.md) (`RUF046`)
- [`map-int-version-parsing`](rules/map-int-version-parsing.md) (`RUF048`)
- [`dataclass-enum`](rules/dataclass-enum.md) (`RUF049`)
- [`if-key-in-dict-del`](rules/if-key-in-dict-del.md) (`RUF051`)
- [`class-with-mixed-type-vars`](rules/class-with-mixed-type-vars.md) (`RUF053`)
- [`unnecessary-round`](rules/unnecessary-round.md) (`RUF057`)
- [`starmap-zip`](rules/starmap-zip.md) (`RUF058`)
- [`unused-unpacked-variable`](rules/unused-unpacked-variable.md) (`RUF059`)
- [`access-annotations-from-class-dict`](rules/access-annotations-from-class-dict.md) (`RUF063`)
- [`duplicate-entry-in-dunder-all`](rules/duplicate-entry-in-dunder-all.md) (`RUF068`)
- [`unused-suppression-comment`](rules/unused-suppression-comment.md) (`RUF100`)
- [`renamed-rule-in-suppression-comment`](rules/renamed-rule-in-suppression-comment.md) (`RUF101`)
- [`invalid-pyproject-toml`](rules/invalid-pyproject-toml.md) (`RUF200`)

## tryceratops (TRY)

- [`raise-exception-or-base-exception`](rules/raise-exception-or-base-exception.md) (`TRY002`)
- [`type-check-without-type-error`](rules/type-check-without-type-error.md) (`TRY004`)
- [`verbose-raise`](rules/verbose-raise.md) (`TRY201`)
- [`useless-try-except`](rules/useless-try-except.md) (`TRY203`)
- [`redundant-exception-in-logging-message`](rules/redundant-exception-in-logging-message.md) (`TRY401`)


