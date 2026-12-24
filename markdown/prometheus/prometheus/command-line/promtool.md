<!-- 원문: https://prometheus.io/docs/prometheus/latest/command-line/promtool/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# promtool

Prometheus 모니터링 시스템을 위한 도구입니다.

## 플래그

| 플래그 | 설명 |
| --- | --- |
| <code class="text-nowrap">-h</code>, <code class="text-nowrap">--help</code> | 상황에 맞는 도움말을 표시합니다(--help-long과 --help-man도 사용해 보세요). |
| <code class="text-nowrap">--version</code> | 애플리케이션 버전을 표시합니다. |
| <code class="text-nowrap">--experimental</code> | 실험적 명령을 활성화합니다. |
| <code class="text-nowrap">--enable-feature</code> <code class="text-nowrap">...</code> | 활성화할 기능 이름을 쉼표로 구분한 것입니다. 유효한 옵션: promql-experimental-functions, promql-delayed-name-removal, promql-unquoted-utf8-names. 자세한 내용은 https://prometheus.io/docs/prometheus/latest/feature_flags/ 를 참고하세요. |

## 명령

| 명령 | 설명 |
| --- | --- |
| help | 도움말을 표시합니다. |
| check | 리소스의 유효성을 확인합니다. |
| query | Prometheus 서버에 쿼리를 실행합니다. |
| debug | 디버그 정보를 가져옵니다. |
| push | Prometheus 서버로 푸시합니다. |
| test | 단위 테스트를 수행합니다. |
| tsdb | tsdb 명령을 실행합니다. |
| promql | PromQL을 형식화하고 편집합니다. --experimental 플래그가 필요합니다. |

### `promtool help`

도움말을 표시합니다.

#### 인수

| 인수 | 설명 |
| --- | --- |
| command | 명령에 대한 도움말을 표시합니다. |

### `promtool check`

리소스의 유효성을 확인합니다.

#### 플래그

| 플래그 | 설명 | 기본값 |
| --- | --- | --- |
| <code class="text-nowrap">--query.lookback-delta</code> | 서버의 최대 쿼리 룩백 기간입니다. | `5m` |

##### `promtool check service-discovery`

주어진 작업 이름에 대해 서비스 디스커버리를 수행하고 레이블 재지정을 포함한 결과를 보고합니다.

###### 플래그

| 플래그 | 설명 | 기본값 |
| --- | --- | --- |
| <code class="text-nowrap">--timeout</code> | 디스커버리 결과를 기다리는 시간입니다. | `30s` |

###### 인수

| 인수 | 설명 | 필수 |
| --- | --- | --- |
| config-file | Prometheus 설정 파일입니다. | 예 |
| job | 서비스 디스커버리를 실행할 작업입니다. | 예 |

##### `promtool check config`

설정 파일이 유효한지 확인합니다.

###### 플래그

| 플래그 | 설명 | 기본값 |
| --- | --- | --- |
| <code class="text-nowrap">--syntax-only</code> | 설정에서 참조하는 파일과 내용의 유효성 검사는 무시하고 설정 파일의 문법만 확인합니다. |  |
| <code class="text-nowrap">--lint</code> | 설정에 지정된 규칙/스크레이프 설정에 적용할 린트 검사입니다. 사용할 수 있는 옵션: all, duplicate-rules, none, too-long-scrape-interval. 린트를 비활성화하려면 --lint=none을 사용합니다. | `duplicate-rules` |
| <code class="text-nowrap">--lint-fatal</code> | 린트 오류가 있으면 종료 코드 3으로 종료합니다. | `false` |
| <code class="text-nowrap">--ignore-unknown-fields</code> | 설정 파일이 읽는 규칙 그룹의 알 수 없는 필드를 무시합니다. 사용자 지정 메타데이터로 규칙 파일을 확장하고 싶을 때 유용합니다. Prometheus 서버는 기본적으로 엄격한 검사를 수행하므로 서버에 로드하기 전에 해당 필드를 반드시 제거하세요. | `false` |
| <code class="text-nowrap">--agent</code> | 에이전트 모드의 Prometheus용 설정 파일을 확인합니다. |  |

###### 인수

| 인수 | 설명 | 필수 |
| --- | --- | --- |
| config-files | 확인할 설정 파일입니다. | 예 |

##### `promtool check web-config`

웹 설정 파일이 유효한지 확인합니다.

###### 인수

| 인수 | 설명 | 필수 |
| --- | --- | --- |
| web-config-files | 확인할 설정 파일입니다. | 예 |

##### `promtool check healthy`

Prometheus 서버가 정상인지 확인합니다.

###### 플래그

| 플래그 | 설명 | 기본값 |
| --- | --- | --- |
| <code class="text-nowrap">--http.config.file</code> | HTTP 클라이언트 설정 파일입니다. 자세한 내용은 https://prometheus.io/docs/prometheus/latest/configuration/promtool 을 참고하세요. |  |
| <code class="text-nowrap">--url</code> | Prometheus 서버의 URL입니다. | `http://localhost:9090` |

##### `promtool check ready`

Prometheus 서버가 준비되었는지 확인합니다.

###### 플래그

| 플래그 | 설명 | 기본값 |
| --- | --- | --- |
| <code class="text-nowrap">--http.config.file</code> | HTTP 클라이언트 설정 파일입니다. 자세한 내용은 https://prometheus.io/docs/prometheus/latest/configuration/promtool 을 참고하세요. |  |
| <code class="text-nowrap">--url</code> | Prometheus 서버의 URL입니다. | `http://localhost:9090` |

##### `promtool check rules`

규칙 파일이 유효한지 확인합니다.

###### 플래그

| 플래그 | 설명 | 기본값 |
| --- | --- | --- |
| <code class="text-nowrap">--lint</code> | 적용할 린트 검사입니다. 사용할 수 있는 옵션: all, duplicate-rules, none. 린트를 비활성화하려면 --lint=none을 사용합니다. | `duplicate-rules` |
| <code class="text-nowrap">--lint-fatal</code> | 린트 오류가 있으면 종료 코드 3으로 종료합니다. | `false` |
| <code class="text-nowrap">--ignore-unknown-fields</code> | 규칙 파일의 알 수 없는 필드를 무시합니다. 사용자 지정 메타데이터로 규칙 파일을 확장하고 싶을 때 유용합니다. Prometheus 서버는 기본적으로 엄격한 검사를 수행하므로 서버에 로드하기 전에 해당 필드를 반드시 제거하세요. | `false` |

###### 인수

| 인수 | 설명 |
| --- | --- |
| rule-files | 확인할 규칙 파일이며, 기본적으로 표준 입력에서 읽습니다. |

##### `promtool check metrics`

표준 입력으로 Prometheus 메트릭을 전달하여 일관성과 정확성을 린트하고, 선택적으로 카디널리티 분석을 수행합니다.

예제:

$ cat metrics.prom | promtool check metrics

$ curl -s http://localhost:9090/metrics | promtool check metrics `--extended`

$ curl -s http://localhost:9100/metrics | promtool check metrics `--extended` `--lint`=none

###### 플래그

| 플래그 | 설명 | 기본값 |
| --- | --- | --- |
| <code class="text-nowrap">--extended</code> | 메트릭의 카디널리티와 관련된 확장 정보를 출력합니다. |  |
| <code class="text-nowrap">--lint</code> | 메트릭에 적용할 린트 검사입니다. 사용할 수 있는 옵션: all, none. 메트릭 린트를 비활성화하려면 --lint=none을 사용합니다. | `all` |

### `promtool query`

Prometheus 서버에 쿼리를 실행합니다.

#### 플래그

| 플래그 | 설명 | 기본값 |
| --- | --- | --- |
| <code class="text-nowrap">-o</code>, <code class="text-nowrap">--format</code> | 쿼리의 출력 형식입니다. | `promql` |
| <code class="text-nowrap">--http.config.file</code> | HTTP 클라이언트 설정 파일입니다. 자세한 내용은 https://prometheus.io/docs/prometheus/latest/configuration/promtool 을 참고하세요. |  |

##### `promtool query instant`

인스턴트 쿼리를 실행합니다.

###### 플래그

| 플래그 | 설명 |
| --- | --- |
| <code class="text-nowrap">--time</code> | 쿼리 평가 시간입니다(RFC3339 또는 Unix 타임스탬프). |
| <code class="text-nowrap">--header</code> | 서버에 보낼 추가 헤더입니다. |

###### 인수

| 인수 | 설명 | 필수 |
| --- | --- | --- |
| server | 쿼리할 Prometheus 서버입니다. | 예 |
| expr | PromQL 쿼리 표현식입니다. | 예 |

##### `promtool query range`

범위 쿼리를 실행합니다.

###### 플래그

| 플래그 | 설명 |
| --- | --- |
| <code class="text-nowrap">--header</code> | 서버에 보낼 추가 헤더입니다. |
| <code class="text-nowrap">--start</code> | 쿼리 범위의 시작 시간입니다(RFC3339 또는 Unix 타임스탬프). |
| <code class="text-nowrap">--end</code> | 쿼리 범위의 종료 시간입니다(RFC3339 또는 Unix 타임스탬프). |
| <code class="text-nowrap">--step</code> | 쿼리 단계 크기입니다(기간). |

###### 인수

| 인수 | 설명 | 필수 |
| --- | --- | --- |
| server | 쿼리할 Prometheus 서버입니다. | 예 |
| expr | PromQL 쿼리 표현식입니다. | 예 |

##### `promtool query series`

시계열 쿼리를 실행합니다.

###### 플래그

| 플래그 | 설명 |
| --- | --- |
| <code class="text-nowrap">--match</code> <code class="text-nowrap">...</code> | 시계열 셀렉터입니다. 여러 번 지정할 수 있습니다. |
| <code class="text-nowrap">--start</code> | 시작 시간입니다(RFC3339 또는 Unix 타임스탬프). |
| <code class="text-nowrap">--end</code> | 종료 시간입니다(RFC3339 또는 Unix 타임스탬프). |

###### 인수

| 인수 | 설명 | 필수 |
| --- | --- | --- |
| server | 쿼리할 Prometheus 서버입니다. | 예 |

##### `promtool query labels`

레이블 쿼리를 실행합니다.

###### 플래그

| 플래그 | 설명 |
| --- | --- |
| <code class="text-nowrap">--start</code> | 시작 시간입니다(RFC3339 또는 Unix 타임스탬프). |
| <code class="text-nowrap">--end</code> | 종료 시간입니다(RFC3339 또는 Unix 타임스탬프). |
| <code class="text-nowrap">--match</code> <code class="text-nowrap">...</code> | 시계열 셀렉터입니다. 여러 번 지정할 수 있습니다. |

###### 인수

| 인수 | 설명 | 필수 |
| --- | --- | --- |
| server | 쿼리할 Prometheus 서버입니다. | 예 |
| name | 레이블 값을 제공할 레이블 이름입니다. | 예 |

##### `promtool query analyze`

특정 메트릭의 사용 패턴을 분석하기 위해 Prometheus에 쿼리를 실행합니다.

###### 플래그

| 플래그 | 설명 | 기본값 |
| --- | --- | --- |
| <code class="text-nowrap">--server</code> | 쿼리할 Prometheus 서버입니다. |  |
| <code class="text-nowrap">--type</code> | 메트릭 타입: 히스토그램. |  |
| <code class="text-nowrap">--duration</code> | 분석할 시간 범위입니다. | `1h` |
| <code class="text-nowrap">--time</code> | 쿼리 시간입니다(RFC3339 또는 Unix 타임스탬프). 기본값은 현재입니다. |  |
| <code class="text-nowrap">--match</code> <code class="text-nowrap">...</code> | 시계열 셀렉터입니다. 여러 번 지정할 수 있습니다. |  |

### `promtool debug`

디버그 정보를 가져옵니다.

##### `promtool debug pprof`

프로파일링 디버그 정보를 가져옵니다.

###### 인수

| 인수 | 설명 | 필수 |
| --- | --- | --- |
| server | pprof 파일을 가져올 Prometheus 서버입니다. | 예 |

##### `promtool debug metrics`

메트릭 디버그 정보를 가져옵니다.

###### 인수

| 인수 | 설명 | 필수 |
| --- | --- | --- |
| server | 메트릭을 가져올 Prometheus 서버입니다. | 예 |

##### `promtool debug all`

모든 디버그 정보를 가져옵니다.

###### 인수

| 인수 | 설명 | 필수 |
| --- | --- | --- |
| server | 모든 디버그 정보를 가져올 Prometheus 서버입니다. | 예 |

### `promtool push`

Prometheus 서버로 푸시합니다.

#### 플래그

| 플래그 | 설명 |
| --- | --- |
| <code class="text-nowrap">--http.config.file</code> | HTTP 클라이언트 설정 파일입니다. 자세한 내용은 https://prometheus.io/docs/prometheus/latest/configuration/promtool 을 참고하세요. |

##### `promtool push metrics`

Prometheus 원격 쓰기로 메트릭을 푸시합니다(테스트 목적으로만 사용).

###### 플래그

| 플래그 | 설명 | 기본값 |
| --- | --- | --- |
| <code class="text-nowrap">--label</code> | 메트릭에 붙일 레이블입니다. 여러 번 지정할 수 있습니다. | `job=promtool` |
| <code class="text-nowrap">--timeout</code> | 메트릭 푸시를 기다리는 시간입니다. | `30s` |
| <code class="text-nowrap">--header</code> | Prometheus 원격 쓰기 헤더입니다. |  |
| <code class="text-nowrap">--protobuf_message</code> | 쓸 때 사용할 Protobuf 메시지입니다(prometheus.WriteRequest 또는 io.prometheus.write.v2.Request). | `prometheus.WriteRequest` |
| <code class="text-nowrap">--remote-write.path</code> | 기본 원격 쓰기 API 경로를 재정의합니다. | `/api/v1/write` |

###### 인수

| 인수 | 설명 | 필수 |
| --- | --- | --- |
| remote-write-url | 메트릭을 푸시할 Prometheus 원격 쓰기 URL입니다. | 예 |
| metric-files | 푸시할 메트릭 파일이며, 기본적으로 표준 입력에서 읽습니다. |  |

### `promtool test`

단위 테스트를 수행합니다.

#### 플래그

| 플래그 | 설명 |
| --- | --- |
| <code class="text-nowrap">--junit</code> | JUnit XML 테스트 결과를 저장할 파일 경로입니다. |

##### `promtool test rules`

규칙에 대한 단위 테스트입니다.

###### 플래그

| 플래그 | 설명 | 기본값 |
| --- | --- | --- |
| <code class="text-nowrap">--run</code> <code class="text-nowrap">...</code> | 설정하면 이름이 정규식과 일치하는 테스트 그룹만 실행합니다. 여러 번 지정할 수 있습니다. |  |
| <code class="text-nowrap">--debug</code> | 단위 테스트 디버깅을 활성화합니다. | `false` |
| <code class="text-nowrap">--diff</code> | [실험적] 예상 출력과 받은 출력의 차이를 색상으로 출력합니다. | `false` |
| <code class="text-nowrap">--ignore-unknown-fields</code> | 테스트 파일의 알 수 없는 필드를 무시합니다. 사용자 지정 메타데이터로 규칙 파일을 확장하고 싶을 때 유용합니다. Prometheus 서버는 기본적으로 엄격한 검사를 수행하므로 서버에 로드하기 전에 해당 필드를 반드시 제거하세요. | `false` |

###### 인수

| 인수 | 설명 | 필수 |
| --- | --- | --- |
| test-rule-file | 단위 테스트 파일입니다. | 예 |

### `promtool tsdb`

tsdb 명령을 실행합니다.

##### `promtool tsdb bench`

벤치마크를 실행합니다.

##### `promtool tsdb bench write`

쓰기 성능 벤치마크를 실행합니다.

###### 플래그

| 플래그 | 설명 | 기본값 |
| --- | --- | --- |
| <code class="text-nowrap">--out</code> | 출력 경로를 설정합니다. | `benchout` |
| <code class="text-nowrap">--metrics</code> | 읽을 메트릭 수입니다. | `10000` |
| <code class="text-nowrap">--scrapes</code> | 시뮬레이션할 스크레이프 횟수입니다. | `3000` |

###### 인수

| 인수 | 설명 | 기본값 |
| --- | --- | --- |
| file | 샘플 데이터가 있는 입력 파일입니다. 기본값은 (../../tsdb/testdata/20kseries.json)입니다. | `../../tsdb/testdata/20kseries.json` |

##### `promtool tsdb analyze`

변동(churn), 레이블 쌍 카디널리티, 컴팩션 효율성을 분석합니다.

###### 플래그

| 플래그 | 설명 | 기본값 |
| --- | --- | --- |
| <code class="text-nowrap">--limit</code> | 각 목록에 표시할 항목 수입니다. | `20` |
| <code class="text-nowrap">--extended</code> | 확장 분석을 실행합니다. |  |
| <code class="text-nowrap">--match</code> | 분석할 시계열 셀렉터입니다. 현재는 매처 집합을 1개만 지원합니다. |  |

###### 인수

| 인수 | 설명 | 기본값 |
| --- | --- | --- |
| db path | 데이터베이스 경로입니다(기본값은 data/). | `data/` |
| block id | 분석할 블록입니다(기본값은 마지막 블록). |  |

##### `promtool tsdb list`

tsdb 블록을 나열합니다.

###### 플래그

| 플래그 | 설명 |
| --- | --- |
| <code class="text-nowrap">-r</code>, <code class="text-nowrap">--human-readable</code> | 사람이 읽기 쉬운 값을 출력합니다. |

###### 인수

| 인수 | 설명 | 기본값 |
| --- | --- | --- |
| db path | 데이터베이스 경로입니다(기본값은 data/). | `data/` |

##### `promtool tsdb dump`

TSDB에서 데이터(시계열+샘플 또는 선택적으로 시계열만)를 덤프합니다.

###### 플래그

| 플래그 | 설명 | 기본값 |
| --- | --- | --- |
| <code class="text-nowrap">--sandbox-dir-root</code> | 샌드박스 디렉터리를 만들 루트 디렉터리입니다. 이 샌드박스는 WAL 재생이 청크를 생성하는 경우에 사용됩니다(기본값은 데이터베이스 경로). 샌드박스는 마지막에 정리됩니다. |  |
| <code class="text-nowrap">--min-time</code> | 덤프할 최소 타임스탬프이며, Unix 에포크 이후의 밀리초입니다. | `-9223372036854775808` |
| <code class="text-nowrap">--max-time</code> | 덤프할 최대 타임스탬프이며, Unix 에포크 이후의 밀리초입니다. | `9223372036854775807` |
| <code class="text-nowrap">--match</code> <code class="text-nowrap">...</code> | 시계열 셀렉터입니다. 여러 번 지정할 수 있습니다. | `{__name__=~'(?s:.*)'}` |
| <code class="text-nowrap">--format</code> | 덤프의 출력 형식입니다(prom(기본값) 또는 seriesjson). | `prom` |

###### 인수

| 인수 | 설명 | 기본값 |
| --- | --- | --- |
| db path | 데이터베이스 경로입니다(기본값은 data/). | `data/` |

##### `promtool tsdb dump-openmetrics`

[실험적] TSDB의 샘플을 OpenMetrics 텍스트 형식으로 덤프합니다. OpenMetrics로 표현할 수 없는 네이티브 히스토그램과 스테일 마커는 제외합니다.

###### 플래그

| 플래그 | 설명 | 기본값 |
| --- | --- | --- |
| <code class="text-nowrap">--sandbox-dir-root</code> | 샌드박스 디렉터리를 만들 루트 디렉터리입니다. 이 샌드박스는 WAL 재생이 청크를 생성하는 경우에 사용됩니다(기본값은 데이터베이스 경로). 샌드박스는 마지막에 정리됩니다. |  |
| <code class="text-nowrap">--min-time</code> | 덤프할 최소 타임스탬프이며, Unix 에포크 이후의 밀리초입니다. | `-9223372036854775808` |
| <code class="text-nowrap">--max-time</code> | 덤프할 최대 타임스탬프이며, Unix 에포크 이후의 밀리초입니다. | `9223372036854775807` |
| <code class="text-nowrap">--match</code> <code class="text-nowrap">...</code> | 시계열 셀렉터입니다. 여러 번 지정할 수 있습니다. | `{__name__=~'(?s:.*)'}` |

###### 인수

| 인수 | 설명 | 기본값 |
| --- | --- | --- |
| db path | 데이터베이스 경로입니다(기본값은 data/). | `data/` |

##### `promtool tsdb create-blocks-from`

[실험적] 입력에서 샘플을 가져와 TSDB 블록을 만듭니다. 자세한 내용은 저장소 문서를 참고하세요.

###### 플래그

| 플래그 | 설명 |
| --- | --- |
| <code class="text-nowrap">-r</code>, <code class="text-nowrap">--human-readable</code> | 사람이 읽기 쉬운 값을 출력합니다. |
| <code class="text-nowrap">-q</code>, <code class="text-nowrap">--quiet</code> | 생성된 블록을 출력하지 않습니다. |

##### `promtool tsdb create-blocks-from openmetrics`

OpenMetrics 입력에서 샘플을 가져와 TSDB 블록을 만듭니다. 자세한 내용은 저장소 문서를 참고하세요.

###### 플래그

| 플래그 | 설명 |
| --- | --- |
| <code class="text-nowrap">--label</code> | 메트릭에 붙일 레이블입니다. 여러 번 지정할 수 있습니다. 예: --label=label_name=label_value |

###### 인수

| 인수 | 설명 | 기본값 | 필수 |
| --- | --- | --- | --- |
| input file | 샘플을 읽을 OpenMetrics 파일입니다. |  | 예 |
| output directory | 생성된 블록의 출력 디렉터리입니다. | `data/` |  |

##### `promtool tsdb create-blocks-from rules`

새 기록 규칙에 대한 데이터 블록을 만듭니다.

###### 플래그

| 플래그 | 설명 | 기본값 |
| --- | --- | --- |
| <code class="text-nowrap">--http.config.file</code> | HTTP 클라이언트 설정 파일입니다. 자세한 내용은 https://prometheus.io/docs/prometheus/latest/configuration/promtool 을 참고하세요. |  |
| <code class="text-nowrap">--url</code> | 규칙을 백필할 데이터가 있는 Prometheus API의 URL입니다. | `http://localhost:9090` |
| <code class="text-nowrap">--start</code> | 새 규칙의 백필을 시작할 시간입니다. RFC3339 형식의 날짜 또는 Unix 타임스탬프여야 합니다. 필수입니다. |  |
| <code class="text-nowrap">--end</code> | 종료 시간을 제공하면 제공된 규칙 파일의 모든 기록 규칙이 종료 시간까지 백필됩니다. 기본적으로 3시간 전까지 백필합니다. RFC3339 형식의 날짜 또는 Unix 타임스탬프여야 합니다. |  |
| <code class="text-nowrap">--output-dir</code> | 생성된 블록의 출력 디렉터리입니다. | `data/` |
| <code class="text-nowrap">--eval-interval</code> | 기록 규칙 파일에 값이 설정되지 않은 경우 백필할 때 규칙을 평가하는 빈도입니다. | `60s` |

###### 인수

| 인수 | 설명 | 필수 |
| --- | --- | --- |
| rule-files | 백필할 기록 규칙이 들어 있는 하나 이상의 파일 목록입니다. 파일에 나열된 모든 기록 규칙이 백필됩니다. 경보 규칙은 평가되지 않습니다. | 예 |

### `promtool promql`

PromQL을 형식화하고 편집합니다. `--experimental` 플래그가 필요합니다.

##### `promtool promql format`

PromQL 쿼리를 보기 좋은 형태로 형식화합니다.

###### 인수

| 인수 | 설명 | 필수 |
| --- | --- | --- |
| query | PromQL 쿼리입니다. | 예 |

##### `promtool promql label-matchers`

기존 PromQL 쿼리에 포함된 레이블 매처를 편집합니다.

##### `promtool promql label-matchers set`

쿼리에 레이블 매처를 설정합니다.

###### 플래그

| 플래그 | 설명 | 기본값 |
| --- | --- | --- |
| <code class="text-nowrap">-t</code>, <code class="text-nowrap">--type</code> | 설정할 레이블 매처의 타입입니다. | `=` |

###### 인수

| 인수 | 설명 | 필수 |
| --- | --- | --- |
| query | PromQL 쿼리입니다. | 예 |
| name | 설정할 레이블 매처의 이름입니다. | 예 |
| value | 설정할 레이블 매처의 값입니다. | 예 |

##### `promtool promql label-matchers delete`

쿼리에서 레이블을 삭제합니다.

###### 인수

| 인수 | 설명 | 필수 |
| --- | --- | --- |
| query | PromQL 쿼리입니다. | 예 |
| name | 삭제할 레이블의 이름입니다. | 예 |
