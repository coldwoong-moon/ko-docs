<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector/load-testing | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 부하 테스트

웹 클라이언트, CLI, mcpdo에서 도구 또는 도구, 리소스, 프롬프트의 가중 조합을 반복적이고 동시적으로 호출하고 지연 시간과 오류율 요약 읽기

Inspector는 자신의 연결 중 하나로 서버를 계속 호출할 수 있습니다. 그래서 별도의 스크립트에서 연결의 트랜스포트, 헤더, OAuth를 다시 만들지 않고도 동시 트래픽이나 지속 트래픽에서 서버가 어떻게 동작하는지 볼 수 있습니다. 실행이 끝나면 지연 시간과 오류율 요약 하나를 얻습니다.

세 가지 프런트엔드 뒤에서 하나의 엔진이 실행되므로, 설정과 기본값, 요약 필드는 어디서나 같은 의미입니다.

| 클라이언트 | 실행을 시작하는 방법 |
| --- | --- |
| [웹](web.md) | Tools 화면에서 도구의 **Load test** 버튼을 누릅니다. |
| [CLI](cli.md) | `--method tools/call --load`를 사용합니다. 연결하고, 실행하고, 연결을 끊습니다. |
| [mcpdo](mcpdo.md) | 열린 연결에 `tools/call --load`를 사용하며, 데몬 안에서 실행됩니다. |

## 웹 클라이언트에서

Tools 화면에서 도구를 선택하고 **Execute Tool** 옆의 **Load test**를 선택하세요. 각 호출은 현재 도구의 폼에 있는 인수를 보내므로 먼저 폼을 채우세요. 값에 있는 `{{seq}}` 같은 플레이스홀더는 호출마다 채워집니다([인수 바꾸기](#varying-the-arguments) 참고).

![](../../../../../../mcp/images/inspector/load-test-button.png.webp)

패널은 선택한 도구나 붙여 넣은 [시나리오](#scenarios)에 부하를 줍니다. 동시성, 속도(가능한 한 빠르게 하려면 비워 둠), 지속 시간 또는 요청 수, 워밍업을 설정하거나, 쉼표로 구분한 **Steps**를 지정해 동시성이나 속도별로 [단계적 부하](#stepped-and-ramped-load)를 실행하세요. 그런 다음 **Start**를 선택하세요.

![](../../../../../../mcp/images/inspector/load-test-form.png.webp)

실행하는 동안 진행 줄에 지금까지의 호출 수와 최신 p50 및 p99가 표시됩니다. **Stop**은 실행을 일찍 끝냅니다.

![](../../../../../../mcp/images/inspector/load-test-running.png.webp)

실행이 끝나면 요약이 표로 렌더링됩니다. 개수와 비율의 개요, 성공한 호출과 실패한 호출의 지연 시간 백분위수, 그리고 해당하는 경우 워밍업, 단계, 스테이지, 오류 메시지가 표시됩니다. 필드는 명령줄이 보고하는 것과 같으며 [요약](#the-summary)에 설명되어 있습니다.

![](../../../../../../mcp/images/inspector/load-test-summary.png.webp)

![](../../../../../../mcp/images/inspector/load-test-scenario-stages.png.webp)

검사 대상 연결은 트랜스포트, OAuth 토큰, 헤더, 협상된 세대와 함께 탭에 있으므로, 실행은 백엔드가 아니라 브라우저에서 이루어집니다. 따라서 모든 호출이 브라우저와 백엔드 사이의 홉을 거치고 페이지가 각 호출을 모니터링 사이드바에 기록하므로, 지연 시간에는 둘 다 포함됩니다. 페이지가 아니라 서버를 측정하는 수치를 얻으려면 사이드바를 닫으세요.

## 명령줄에서

CLI와 mcpdo에서 같은 실행을 하는 방법은 다음과 같습니다.

```bash
# 20 calls in flight for 30 seconds
mcp-inspector --cli <server> --method tools/call --tool-name search \
  --tool-arg query=mcp --load --load-concurrency 20 --load-duration 30

# exactly 500 calls, started at no more than 50 per second
mcp-inspector --cli <server> --method tools/call --tool-name search \
  --tool-arg query=mcp --load --load-requests 500 --load-rate 50

# the first run again, on an open mcpdo connection
mcpdo @my-server tools/call search query:=mcp --load --load-concurrency 20 --load-duration 30
```

| 플래그 | 의미 |
| --- | --- |
| `--load` | 도구를 한 번 호출하는 대신 부하 테스트합니다. `--method tools/call`과 `--tool-name <name>`(또는 [시나리오](#scenarios))이 필요합니다. |
| `--load-concurrency <n>` | 동시에 진행 중일 수 있는 최대 호출 수입니다(기본값 `10`). |
| `--load-duration <sec>` | 이 초가 지나면 호출 *시작*을 멈춥니다. 이미 진행 중인 호출은 끝까지 실행됩니다. `--load-requests`를 설정하지 않으면 기본값은 `10`입니다. |
| `--load-requests <n>` | 이 수만큼 호출을 시작한 뒤 멈춥니다. `--load-duration`도 있으면 먼저 도달한 쪽에서 실행이 끝납니다. |
| `--load-rate <n>` | 모든 워커를 합쳐 초당 최대 이 수만큼의 호출을 균등한 간격으로 시작합니다(기본값은 무제한). |
| `--load-progress <sec>` | stderr에 진행 줄을 출력하는 주기입니다(기본값 `5`). [실행 지켜보기](#watching-a-run)를 참고하세요. |
| `--load-interval <sec>` | 이 길이의 버킷으로 나눈 시계열로도 실행을 보고합니다. |
| `--load-warmup <sec>` | 같은 동시성과 속도로 먼저 이 시간만큼 실행하고, 그 호출을 모든 수치에서 제외합니다. |

그 밖의 `--load-*` 플래그는 트래픽의 형태를 정하거나 결과를 판정하며, 각 그룹은 아래에서 다룹니다.

| 주제 | 플래그 |
| --- | --- |
| [인수 바꾸기](#varying-the-arguments) | `--load-args-file`, `--load-args-random`, 인수 값의 플레이스홀더 |
| [시나리오](#scenarios) | `--load-scenario` |
| [단계적 부하와 램프 부하](#stepped-and-ramped-load) | `--load-steps`, `--load-ramp`, `--load-step-by`, `--load-step-duration`, `--load-stop-on-breach` |
| [개방 루프](#open-loop) | `--load-open-loop` |
| [모든 호출 저장하기](#saving-every-call) | `--output`(CLI 전용) |
| [임계값](#thresholds) | `--load-max-error-rate`, `--load-max-p50`, `--load-max-p95`, `--load-max-p99`, `--load-min-throughput` |
| [기준선과 비교하기](#comparing-against-a-baseline) | `--load-baseline`, `--load-max-regression` |
| [여러 세션](#multiple-sessions) | `--load-connections` |
| [세션 회전](#session-churn) | `--load-churn`, `--load-churn-calls` |
| [알림 팬아웃](#notification-fan-out) | `--load-subscribe`, `--load-subscribers`, `--load-subscribe-wait` |
| [여러 생성기 프로세스](#multiple-generator-processes) | `--load-workers`(CLI 전용) |

각 `--load-*` 플래그에는 `--load`가 필요합니다. CLI에서 `--load`는 `tools/call`이 아닌 메서드와 함께 사용하거나 `--app-info`, `--output-format`, `--list-stored-auth`, `--print-handoff`와 함께 사용하면 거부됩니다. 이러한 실수와 함께 사용할 수 없는 `--load-*` 플래그 쌍은 모두 봉투 `code` `load_flag_conflict`와 함께 `1`로 종료합니다.

## 요약

[웹 클라이언트](#in-the-web-client)는 요약을 표로 보여 줍니다. 명령줄에서는 다음 세 가지 형태 중 하나로 stdout에 출력됩니다.

- **`--format text`, 또는 stdout이 터미널이고 `--format`이 없는 경우:** 짧고 읽기 쉬운 표이며, `NO_COLOR`를 설정하지 않으면 색상이 적용됩니다. mcpdo도 같은 표를 출력합니다.
- **`--format json`:** `{ "result": … }`로 감싼 요약입니다.
- **stdout이 파이프나 파일이고 `--format`이 없는 경우:** 보기 좋게 정렬된 JSON으로 된 요약만 출력하므로, 이전 릴리스에 맞춰 작성한 스크립트가 계속 동작합니다. 명시하려면 `--format json`을 전달하세요.

JSON 요약은 다음과 같습니다.

```json
{
  "tool": "search",
  "concurrency": 20,
  "durationMs": 30000,
  "requests": 41210,
  "ok": 41187,
  "toolErrors": 0,
  "errors": 23,
  "errorRate": 0.0006,
  "elapsedMs": 30012.4,
  "throughput": 1373.12,
  "okThroughput": 1372.35,
  "latencyMs": {
    "min": 2.1,
    "mean": 14.5,
    "p50": 12.9,
    "p90": 22.4,
    "p95": 30.7,
    "p99": 61.3,
    "p999": 140.2,
    "max": 212.8
  },
  "errorLatencyMs": {
    "min": 30001.2,
    "mean": 30003.1,
    "p50": 30002.9,
    "p90": 30004.1,
    "p95": 30004.6,
    "p99": 30004.8,
    "p999": 30004.8,
    "max": 30004.8
  },
  "errorMessages": [{ "message": "Request timed out", "count": 23 }],
  "toolErrorMessages": []
}
```

- **`toolErrors`**는 `isError: true`가 있는 결과, 즉 도구가 실행되어 실패를 보고한 결과의 수입니다. **`errors`**는 프로토콜 오류, 요청 타임아웃, 끊어진 연결처럼 결과를 만들지 못한 호출의 수입니다. `errorRate`는 둘을 합쳐 `requests`로 나눈 값이며 소수점 넷째 자리로 반올림합니다.
- **`errorMessages`**는 발생한 메시지를 빈도별로 묶습니다. 서로 다른 메시지를 처음 열 개까지 보관하고 나머지는 `(other)`로 집계합니다. **`toolErrorMessages`**는 `isError` 결과에 대해 각 결과의 첫 텍스트 블록을 200자로 잘라 같은 작업을 하므로, 모든 호출이 `rate limited`를 반환한 실행이라면 그 사실이 드러납니다.
- **지연 시간**은 클라이언트에서 호출마다 밀리초 단위로 측정합니다. `latencyMs`는 성공한 호출만, `errorLatencyMs`는 실패한 호출만 다루므로, 즉시 반환되는 실패 때문에 어려움을 겪는 서버가 빨라 보이는 일이 없습니다. 해당 호출이 없으면 `null`입니다. `throughput`은 완료된 모든 호출의 초당 수이고, `okThroughput`은 성공한 호출만 셉니다.
- **백분위수**는 `p50`, `p90`, `p95`, `p99`, `p999`(99.9번째)이며 최근접 순위 방식입니다. 실행이 아무리 길어도 메모리는 제한됩니다. 종류별로 처음 10,000개의 지연 시간은 정확히 보관되므로 짧은 실행의 백분위수는 정확하고, 이후의 값은 백분위수가 정확한 값의 1% 이내인 히스토그램에 합쳐집니다. `min`, `max`, `mean`은 항상 정확합니다.
- **`plannedStarts`, `droppedSlots`, `achievedRate`**는 `--load-rate`를 사용할 때만 나타납니다. 시작은 균등한 `1/rate` 격자를 따릅니다. 모든 워커가 바빠서 놓친 슬롯은 나중에 보충하지 않고 버리므로, 정체 뒤에 버스트가 이어지는 일이 없습니다. 그러면 목표 속도를 따라가지 못하는 서버도 계획된 부하의 대부분이 실행되지 않은 채 정상적인 지연 시간을 보고할 수 있으므로, `plannedStarts`의 90% 미만이 시작되면 stderr에 경고가 출력됩니다(`--quiet`로 생략됨). `--load-concurrency`를 높이거나, 속도를 낮추거나, [개방 루프](#open-loop)로 전환하세요. 초당 수백 회 후반 이상의 속도는 근사치로만 달성됩니다.
- **`stoppedEarly`**는 실행이 한도에 도달하기 전에 끝났을 때 `reason` 및 `detail`과 함께 나타납니다. [실행이 실패하거나 중단될 때](#when-a-run-fails-or-stops)를 참고하세요.
- **그 밖의 블록**은 해당 블록을 채우는 모드가 켜져 있을 때만 나타납니다. 시나리오의 `steps`, 단계적 실행의 `stages`, 해당 플래그의 `intervals`와 `warmup`, 그리고 `openLoop`, `connections`, `churn`, `fanout`, `workers`가 있습니다. 기본 실행의 요약에는 이 중 아무것도 없습니다.

`--load-duration`은 새 호출을 멈추지만 진행 중인 호출은 끝날 수 있으므로, `elapsedMs`는 최대 호출 하나만큼 시간 창을 넘을 수 있습니다. `--load-duration`에 도달한 실행은 적어도 그 전체 창에 걸쳐 측정되므로, 5초 동안의 `--load-rate 1` 실행은 초당 1회 호출을 보고합니다. 각 호출은 여전히 서버의 요청 타임아웃(카탈로그나 설정 파일의 `requestTimeout`)으로 제한됩니다.

## 실행 지켜보기

- **진행 상황.** `--load-progress` 초마다 지금까지의 합계와 마지막 간격 동안의 완료 속도, 성공한 호출의 p50 및 p99를 담은 줄이 stderr에 출력됩니다. 예를 들면 `[load 12.0s] 1234 calls (1230 ok, 4 failed), 102.3/s, p50 12.1 / p99 40.2 ms`와 같습니다. 워밍업 중에는 `warm-up`, 단계적 실행에서는 `stage N`이 앞에 붙습니다. `--quiet`로 끌 수 있으며 stdout에는 절대 출력되지 않습니다.
- **시계열.** `--load-interval <sec>`은 `intervals` 배열을 추가합니다. 실행의 호출을 완료 시각별 버킷으로 나누며, 빈 간격을 포함해 간격마다 항목이 하나씩 있으므로 실행 중간의 GC 일시 정지나 느린 누수가 평균에 묻히지 않고 드러납니다. 각 항목에는 `startMs`와 `endMs`가 있고, 이어서 합계와 같은 개수, 비율, 지연 시간, 메시지 집계가 있습니다.
- **워밍업.** `--load-warmup <sec>`은 같은 연결로 먼저 그 시간만큼 실행하고, 그 호출을 모든 수치에서 제외합니다. `--load-duration`과 `--load-requests`는 측정되는 부분만 제한하며, `warmup`은 워밍업이 실행한 내용을 보고합니다. 워밍업이 일찍 멈추면 실행이 그곳에서 끝나고 아무것도 측정되지 않습니다. 첫 번째 스테이지가 이미 그 역할을 하는 `--load-steps` 및 `--load-ramp`와 함께 사용하면 거부됩니다.

## 모든 호출 저장하기

CLI에서 `--load`와 함께 `--output <path>`를 사용하면 측정된 호출마다 NDJSON 한 줄을 씁니다. 직접 만드는 히스토그램, 시간에 따른 산점도, 서버 로그와의 조인처럼 요약으로는 할 수 없는 분석에 사용합니다. 요약은 여전히 stdout에 출력됩니다.

```json
{"seq":17,"worker":3,"startMs":412.5,"latencyMs":14.218,"outcome":"ok"}
{"seq":18,"worker":0,"startMs":415.02,"latencyMs":30001.4,"outcome":"error","message":"Request timed out"}
```

- `seq`는 실행 전체의 호출 번호이고 `worker`는 호출한 워커입니다. `startMs`는 실행의 시작, 또는 단계적 실행에서는 스테이지의 시작부터 측정합니다.
- `outcome`은 `ok`, `tool_error`(결과의 텍스트가 `message`로 있음), `error`(발생한 메시지가 있음)입니다. 시나리오는 `step`을, 단계적 실행은 `stage`를 추가합니다.
- 줄은 완료 순서대로 기록됩니다. 워밍업 호출은 기록되지 않습니다.
- `--output-format`은 `--load`와 함께 사용하면 거부됩니다. 쓸 수 없는 파일은 요약을 출력한 뒤 `1`(`output_write_failed`)로 종료합니다.

## 인수 바꾸기

결과를 캐시하거나 동일한 요청을 중복 제거하는 서버는 실제 트래픽보다 고정된 인수 하나에서 훨씬 빨라 보입니다. 각 호출의 인수를 바꾸는 두 가지 방법을 함께 사용할 수 있습니다.

```bash
# a distinct id per call, and a random page from 1 to 50
mcp-inspector --cli <server> --method tools/call --tool-name lookup \
  --tool-arg id=user-{{seq}} --tool-arg page={{rand:1-50}} --load --load-requests 1000

# one argument object per line of args.ndjson, in turn
mcp-inspector --cli <server> --method tools/call --tool-name search \
  --load --load-args-file args.ndjson --load-duration 30
```

**플레이스홀더**는 호출 인수(`--tool-arg`, `--tool-args-json`, 인수 파일의 행, 시나리오 단계의 `args`와 `uri`)의 모든 문자열 값에서 동작하며, `--load` 실행에서만 동작합니다.

| 플레이스홀더 | 대체되는 값 |
| --- | --- |
| `{{seq}}` | 시작 순서로 매긴 호출 번호이며 `1`부터 시작합니다. |
| `{{worker}}` | 호출하는 워커의 인덱스이며 `0`부터 시작합니다. |
| `{{uuid}}` | 새로운 무작위 UUID(v4)입니다. |
| `{{rand:<min>-<max>}}` | `min` 이상 `max` 이하의 무작위 정수입니다. |

`page={{rand:1-50}}`처럼 숫자 플레이스홀더 하나만으로 된 값은 숫자로 전송되므로, 정수 타입 인수가 정수를 받습니다. `user-{{seq}}`처럼 다른 텍스트 안에 있는 플레이스홀더는 문자열이 됩니다. 이중 중괄호 안의 그 밖의 내용은 작성한 그대로 전송되므로, 그 자체가 템플릿인 인수는 바뀌지 않습니다. 경계가 뒤집혔거나 범위를 벗어난 `{{rand:…}}`는 무엇에든 연결하기 전에 `1`(`load_args_invalid`)로 종료합니다. 플레이스홀더가 없는 `--tool-arg` 값의 타입은 단일 [`tools/call`](cli.md)에서와 똑같이 도구의 `inputSchema`가 결정하므로, `zip=10001`은 문자열 타입 프로퍼티에 `"10001"`로 전달됩니다.

**`--load-args-file <file>`**은 한 줄에 JSON 객체 하나가 있는 NDJSON입니다. 각 호출은 차례로 다음 행을(`--load-args-random`을 사용하면 무작위 행을) 순환하며 가져와 `--tool-arg` 및 `--tool-args-json` 인수에 병합하며, 키가 겹치면 행이 우선합니다. 행 안의 플레이스홀더도 치환됩니다. 읽을 수 없는 파일이나 JSON 객체가 아닌 줄은 `1`(`load_args_invalid`)로 종료합니다. 단계마다 자체 `args`가 있는 `--load-scenario`와는 함께 사용할 수 없습니다.

## 시나리오

실제 트래픽이 고정된 인수를 사용하는 도구 하나인 경우는 드뭅니다. `--load-scenario <file>`은 같은 연결과 한도에서 `tools/call`, `resources/read`, `prompts/get` 단계의 가중 조합을 실행합니다.

```json
{
  "steps": [
    {
      "name": "search",
      "method": "tools/call",
      "tool": "search",
      "args": { "query": "mcp" },
      "weight": 7
    },
    { "method": "resources/read", "uri": "docs://readme", "weight": 2 },
    {
      "method": "prompts/get",
      "prompt": "summarize",
      "args": { "style": "short" },
      "weight": 1
    }
  ]
}
```

```bash
mcp-inspector --cli <server> --method tools/call \
  --load --load-scenario scenario.json --load-duration 30 --load-concurrency 20
```

- **파일**은 위와 같은 객체이거나 단계의 배열입니다. 각 단계에는 `method`와 호출 대상(`tool`, `uri`, `prompt`)이 있고, 선택적으로 `args`(도구와 프롬프트), `meta`(요청의 `_meta`), `weight`(양수, 기본값 `1`), `name`이 있습니다. 그 밖의 키는 오류이므로, `"argument"` 같은 오타는 인수 없이 조용히 보내는 대신 실행을 실패시킵니다. 파일에 문제가 있으면 무엇에든 연결하기 전에 `1`(`load_scenario_invalid`)로 종료합니다.
- **조합은 무작위가 아니라 정확합니다.** 단계는 평활 가중 라운드 로빈으로 선택되므로, 가중치 `7:2:1`은 10회마다 정확히 7, 2, 1회의 호출을 섞어 시작하며, 같은 시나리오의 두 실행을 비교할 수 있습니다.
- **요약**은 최상위에 합계를 유지하므로 임계값이 전체 조합을 판정하고, `steps` 배열을 추가합니다. 배열에는 각 단계의 `name`, `method`, `target`, `weight`에 이어 해당 단계만의 개수, 비율, 지연 시간, 메시지가 합계와 같은 형태로 들어 있습니다.
- **도구는 미리 확인하지만 리소스와 프롬프트는 확인하지 않습니다.** 없는 도구는 측정을 시작하기 전에 `5`(`tool_not_found`)로 종료합니다. 서버가 나열하지 않는 URI나 프롬프트를 제공할 수도 있으므로, 잘못된 항목은 해당 단계의 `errors`로 나타납니다.
- `--load-scenario`는 `--tool-name`, `--tool-arg`, `--tool-args-json`, `--tool-metadata`를 대체하므로, 이 중 어느 것과도 함께 사용하면 거부됩니다. `--method tools/call`은 부하 모드를 선택하므로 여전히 필요합니다.

## 단계적 부하와 램프 부하

하나의 동시성이나 속도는 한 부하 수준에서 서버가 어떻게 동작하는지 보여 줍니다. 지연 시간이나 오류가 증가하기 시작하는 지점을 찾으려면, 한 번의 실행에서 수준을 높여 가며 연속된 스테이지를 실행하고 스테이지마다 요약 행 하나를 얻으세요.

```bash
# concurrency 10, 25, 50, then 100, 30 seconds each
mcp-inspector --cli <server> --method tools/call --tool-name search \
  --tool-arg query=mcp --load --load-steps 10,25,50,100 --load-step-duration 30

# rate from 50/s to 500/s over two minutes in 10 s stairs, over 200 workers,
# stopping at the first stage whose p99 tops 250 ms
mcp-inspector --cli <server> --method tools/call --tool-name search \
  --tool-arg query=mcp --load --load-ramp 50:500:120 --load-step-duration 10 \
  --load-step-by rate --load-concurrency 200 --load-max-p99 250 --load-stop-on-breach
```

- **`--load-steps <list>`**는 수준마다 스테이지 하나를 실행합니다. **`--load-ramp <from>:<to>:<sec>`**은 `sec / --load-step-duration`개의 스테이지로 된 계단이며, 수준은 `from`과 `to`를 포함해 균등하게 배치됩니다. 연속적인 램프가 아니라 계단이므로 모든 수준이 측정에 충분한 시간과 자체 행을 가집니다.
- **`--load-step-by`**는 수준이 무엇을 설정하는지 지정합니다. `concurrency`(기본값)는 진행 중인 호출 수이므로 `--load-concurrency`가 거부됩니다. `rate`는 고정된 `--load-concurrency` 워커 풀에서 초당 시작하는 호출 수이므로 `--load-rate`가 거부됩니다.
- **각 스테이지는 `--load-step-duration`** 초(기본값 `10`) 동안 실행되므로 `--load-duration`과 `--load-requests`는 거부됩니다. 연결은 한 번 열려 모든 스테이지에 사용됩니다.
- **요약**은 모든 스테이지에 걸친 합계를 최상위에 유지하고, 실행된 스테이지마다 전체 요약이 하나씩 있는 `stages` 배열을 추가합니다. 각 요약에는 `stage`, `stepBy`, `level`이 있습니다.
- **조기 중단은 실행 전체를 끝냅니다.** [임계값](#thresholds)이 필요한 `--load-stop-on-breach`를 사용하면 임계값을 위반한 첫 번째 스테이지도 실행을 끝내며, `stoppedEarly.reason`은 `threshold_breached`입니다. 이 플래그가 없으면 모든 스테이지가 실행되고, 어느 스테이지든 위반하면 실행은 여전히 `10`으로 종료합니다.

## 개방 루프

기본적으로 `--load-rate`는 폐쇄 루프입니다. 처리할 워커가 없는 슬롯은 버려지므로, 속도를 따라가지 못하는 서버는 더 적은 요청을 받고 지연 시간이 사용자가 실제로 겪는 것보다 좋아 보입니다. `--load-open-loop`는 대신 속도 격자를 도착 일정으로 유지합니다.

- **실행이 계속되는 동안 슬롯을 버리지 않습니다.** 모든 워커가 바쁠 때 차례가 된 슬롯은 기다렸다가 워커가 비는 즉시 시작합니다.
- **각 호출은 예정된 시작 시각부터 측정**하므로, 워커를 기다린 시간이 지연 시간에 포함되고 느린 서버 뒤의 대기열이 `latencyMs`에 드러납니다.
- `--load-concurrency`는 여전히 진행 중인 호출 수를 제한합니다. 창이 닫힐 때까지 기다리고 있던 슬롯은 `droppedSlots`에 보고되고, 요약에는 `"openLoop": true`가 있습니다.
- `--load-rate`나 `--load-step-by rate`가 필요하며, 후자의 경우 모든 스테이지가 개방 루프로 실행됩니다.

## 실행이 실패하거나 중단될 때

도구는 측정을 시작하기 전에 한 번 조회되므로, 없는 도구는 100% 오류율을 보고하는 대신 `5`로 종료합니다. 그 외에는 요약이 곧 결과이므로, [임계값](#thresholds)이 설정되어 있지 않으면 완료된 실행은 오류율과 관계없이 `0`으로 종료합니다.

실행 중에 서버가 죽으면 나머지 창이 수천 개의 즉각적인 실패로 채워질 수 있으므로, 호출 50개가 연속으로 예외를 발생시키거나 1초 내내 예외만 발생하면 실행을 일찍 중단합니다. 예외가 발생한 호출만 셉니다. 도구 오류는 서버가 응답한 것이기 때문입니다. 요약은 완료된 부분을 다루고 `"stoppedEarly": { "reason": "consecutive_errors" }`를 포함하며, stderr에 경고가 출력됩니다. 종료 코드는 바뀌지 않습니다.

첫 번째 Ctrl+C나 SIGTERM은 새 호출을 멈추고, 진행 중인 호출이 끝나기를 기다리고, 완료된 부분의 요약을 `stoppedEarly.reason` `interrupted`와 함께 출력한 뒤, 임계값을 확인하지 않고 `130`(봉투 `code` `interrupted`)으로 종료합니다. 두 번째 Ctrl+C는 즉시 `130`으로 종료합니다.

부하 실행은 OAuth 단계적 인가를 요청하지 않습니다. 세션에 없는 스코프가 필요한 도구는 모든 호출이 실패하며, 챌린지가 `errorMessages`에 나타납니다. 먼저 도구에 일반 `tools/call`을 한 번 실행해 스코프를 부여한 다음 부하를 주세요.

## 임계값

요약을 파싱하지 않고 실행 결과로 CI 작업을 통제하려면 임계값을 설정하세요.

```bash
# fail the job if more than 1% of calls fail, or p99 is above 250 ms
mcp-inspector --cli <server> --method tools/call --tool-name search \
  --tool-arg query=mcp --load --load-requests 1000 \
  --load-max-error-rate 0.01 --load-max-p99 250
```

| 플래그 | `10`으로 종료하는 경우 | 봉투 `code` |
| --- | --- | --- |
| `--load-max-error-rate <fraction>` | 실패한 호출의 비율이 이 값(`0`에서 `1`)보다 높을 때 | `load_error_rate_exceeded` |
| `--load-max-p50 <ms>` | 성공한 호출의 p50 지연 시간이 이 밀리초보다 높을 때 | `load_p50_exceeded` |
| `--load-max-p95 <ms>` | p95에 대해 위와 같음 | `load_p95_exceeded` |
| `--load-max-p99 <ms>` | p99에 대해 위와 같음 | `load_p99_exceeded` |
| `--load-min-throughput <n>` | 초당 성공한 호출이 이 수보다 적을 때(`okThroughput`) | `load_throughput_below` |

- 어느 경우든 전체 요약이 먼저 출력됩니다. 위반이 있으면 stderr에 오류 봉투를 출력하고 `10`으로 종료합니다. 여러 개를 위반하면 메시지가 모두 나열하고 `code`는 표의 순서에서 첫 번째 것의 이름을 나타냅니다.
- 임계값과 같은 값은 통과합니다. 오류율 검사는 반올림된 `errorRate`가 아니라 실패한 호출의 정확한 비율(`toolErrors`와 `errors`의 합을 `requests`로 나눈 값)을 사용하므로, `--load-max-error-rate 0`은 실패가 하나만 있어도 실패합니다.
- 지연 시간 검사는 성공한 호출을 판정하므로, 호출의 절반이 즉시 실패하는 실행이 실패의 속도 덕분에 통과할 수 없습니다. 성공한 호출이 없는 실행은 비교할 지연 시간이 없으므로 실패합니다. `--load-min-throughput`도 성공한 호출만 셉니다.
- [단계적 실행](#stepped-and-ramped-load)은 스테이지별로 판정하며, 메시지는 위반한 첫 번째 스테이지를 알려 줍니다.

## 기준선과 비교하기

절대 임계값은 직접 골라야 하고, 서버가 바뀌면 다시 골라야 합니다. 대신 "지난번보다 나쁘지 않음"을 기준으로 하려면, 한 실행의 요약을 저장하고 이후 실행을 그것과 비교하세요.

```bash
# on the release: save the summary
mcp-inspector --cli <server> --method tools/call --tool-name search \
  --tool-arg query=mcp --load --load-duration 30 --format json > baseline.json

# on each change: the same run, failing if anything is more than 10% worse
mcp-inspector --cli <server> --method tools/call --tool-name search \
  --tool-arg query=mcp --load --load-duration 30 \
  --load-baseline baseline.json --load-max-regression 10%
```

- **네 가지 수치를 비교합니다.** 성공한 호출의 p50과 p99, `okThroughput`은 상대적 변화로, 오류율은 퍼센트포인트로 비교합니다. 정상적인 기준선의 오류율은 보통 `0`이고 그로부터의 상대적 변화는 무한대이기 때문입니다.
- **비교 결과는 요약 뒤에 stderr로 출력**되며, 수치마다 한 줄입니다(`--quiet`로 생략됨). `--load-max-regression`이 없으면 보고만 합니다. 있으면 허용치보다 더 기준선에서 나빠진 수치가 있을 때 `10`(`load_regression`)으로 종료합니다. 절대 임계값을 먼저 판정합니다.
- **두 실행의 형태가 같아야 합니다.** 도구나 시나리오 단계, 동시성, 지속 시간, 요청 수, 속도, 개방 루프, 연결, 세션 회전, 스테이지가 같아야 합니다. 그렇지 않으면 의미가 다른 숫자를 비교하는 대신 `1`(`load_baseline_mismatch`)로 종료하고 모든 차이를 나열합니다. 단계적 실행은 스테이지별로 비교합니다.
- **기준선은 무엇에든 연결하기 전에 읽습니다.** 두 JSON 형태 모두 허용됩니다. CLI의 `{ "result": … }` 봉투, 또는 mcpdo와 파이프로 연결된 실행이 출력하는 요약입니다. 요약이 아닌 파일이나 일찍 중단된 기준선 실행은 `1`(`load_baseline_invalid`)로 종료합니다.

## 여러 세션

기본적으로 모든 호출이 연결 하나를 공유하므로, 실행은 서버가 단일 세션의 동시 요청을 어떻게 처리하는지 측정합니다. `--load-connections <n>`은 트랜스포트, 헤더, OAuth가 같은 독립적인 연결 `n`개를 엽니다. 세션별 상태, 세션 설정 비용, 연결 한도, 여러 세션에서만 나타나는 경합을 확인할 때 사용하세요.

- **HTTP와 SSE 전용입니다.** stdio에서는 연결마다 자체 서버 프로세스를 생성하므로, `n`개 세션을 처리하는 서버 하나가 아니라 격리된 서버 `n`개를 테스트하게 됩니다. stdio에서 둘 이상의 연결은 `1`(`load_flag_conflict`)로 종료합니다.
- **`--load-concurrency`와 `--load-rate`는 모든 연결의 합계입니다.** 워커는 수가 허용하는 한 균등하게 나뉘므로, `--load-connections`는 `--load-concurrency`를 넘을 수 없습니다.
- **설정 시간은 지연 시간에서 제외됩니다.** 모든 연결은 측정을 시작하기 전에 열립니다. 연결 시간은 `connections.connectMs`에 따로 보고됩니다.
- **열지 못한 연결은 호출 오류가 아닙니다.** 실행은 열린 연결에서 계속되며, 실패는 `errors`나 `errorRate`가 아니라 `connections` 아래에 집계됩니다.

    ```json
    "connections": {
      "requested": 50,
      "opened": 48,
      "failed": 2,
      "connectMs": { "min": 8.2, "mean": 21.7, "p50": 19.4, "p90": 33.0, "p95": 38.1, "p99": 41.8, "p999": 41.8, "max": 41.8 },
      "errorMessages": [{ "message": "Too many sessions", "count": 2 }]
    }
    ```

- **OAuth.** 추가 연결은 첫 번째 연결의 토큰을 재사용하며 직접 로그인을 시작하지 않습니다. 리프레시 토큰을 교체하는 서버에서는 두 연결이 만료된 토큰을 동시에 갱신하면 갱신 하나를 잃을 수 있으며, 이는 호출 오류로 나타납니다.

## 세션 회전

`--load-connections`는 세션을 한 번 열어 유지하므로, 게이트웨이 뒤의 서버가 주로 겪는 세션 설정, 세션별 상태, 수명이 짧은 많은 세션에는 부하가 걸리지 않습니다. `--load-churn`을 사용하면 모든 워커가 연결하고, `--load-churn-calls`회(기본값 `1`) 호출하고, 연결을 끊고, 다시 시작합니다.

```bash
# 20 workers, each opening a fresh session for every 5 calls, for 30 s
mcp-inspector --cli https://example.com/mcp --method tools/call --tool-name search \
  --tool-arg query=mcp --load --load-concurrency 20 --load-duration 30 \
  --load-churn --load-churn-calls 5
```

- **연결은 호출 지연 시간에 포함되지 않습니다.** 세션은 자체 `churn` 블록에 `opened`, `failed`, `closeFailed`, `connectMs`(핸드셰이크 포함), 연결 `errorMessages`로 보고됩니다. [개방 루프](#open-loop)에서는 호출을 예정된 시작 시각부터 측정하므로 연결 시간이 그 안에 포함됩니다.
- **열지 못한 세션은 호출 오류가 아니지만** 조기 중단에는 반영되므로, 모든 세션을 거부하는 서버는 약 1초 만에 실행을 중단시킵니다.
- **HTTP와 SSE 전용입니다.** 이유는 `--load-connections`와 같으며 함께 사용할 수 없습니다. 세션은 저장된 자격 증명만 사용하므로, CLI의 첫 번째 연결이 로그인을 완료합니다.
- **`--load-rate`는 연결을 포함한 세션의 차례를 조절**하므로, 느린 핸드셰이크는 호출을 균등한 격자에서 벗어나게 합니다. 실패하거나 늦은 연결로 잃은 슬롯은 `droppedSlots`로 표시됩니다.

## 알림 팬아웃

요청의 지연 시간은 서버가 `notifications/resources/updated`를 많은 구독자에게 팬아웃하는 비용이나 각 구독자가 기다리는 시간에 대해 아무것도 알려 주지 않습니다. `--load-subscribe <uri>`는 `--load-subscribers`개의 세션(기본값 `1`)을 열고, 각각 리소스를 구독하게 하고, 대신 알림을 측정합니다.

```bash
# 50 subscribers; each call of update_doc should notify all of them
mcp-inspector --cli https://example.com/mcp --method tools/call \
  --tool-name update_doc --tool-arg id=1 --load --load-requests 100 \
  --load-subscribe docs://1 --load-subscribers 50

# no trigger: listen for 30 s to the server's own updates
mcp-inspector --cli https://example.com/mcp --method tools/call --load \
  --load-subscribe feed://live --load-subscribers 50 --load-duration 30
```

- **트리거 방식**은 도구나 시나리오를 사용합니다. 성공한 호출마다 리소스를 한 번 업데이트할 것으로 예상합니다. 각 알림을 해당 호출과 짝지을 수 있도록 트리거는 한 번에 하나씩 실행되며(`--load-concurrency`는 `1`이어야 함), 전달 지연 시간은 해당 호출의 시작부터 측정합니다.
- **수동 방식**은 도구를 사용하지 않습니다. 아무것도 호출하지 않습니다. 실행은 `--load-duration` 동안 수신하며, 전달 지연 시간은 첫 번째 구독자가 각 업데이트를 받은 시점부터 측정하므로 절대 비용이 아니라 팬아웃의 퍼짐을 측정합니다.
- **실행이 끝나면** 구독자는 따라잡을 수 있도록 `--load-subscribe-wait` 초(기본값 `2`)를 얻으며, 그때까지 도착하지 않은 것은 누락된 것입니다. `fanout` 블록은 `updates`(구독자당 예상 수), `delivered`, `missed`, `sessionsMissed`, `unexpected`, `deliveryMs`와 설정 비용인 `connectMs`, `subscribeMs`를 보고합니다.
- 열거나 구독하지 못한 세션은 `failed`에 집계되고 실행은 나머지로 계속됩니다. 구독자가 둘 이상이면 HTTP나 SSE 서버가 필요하며, 추가 세션은 저장된 자격 증명만 사용합니다. 팬아웃은 `--load-connections`, `--load-churn`, 단계적 부하, `--load-warmup`, `--load-open-loop`와 함께 사용할 수 없습니다.

## 여러 생성기 프로세스

Node 프로세스 하나에는 한계가 있으므로, 부하가 높으면 서버가 아니라 Inspector 자체가 병목이 될 수 있습니다. CLI에서 `--load-workers <n>`은 하나의 실행을 생성기 프로세스 `n`개에 분산합니다.

```bash
# 400 in flight, 4000 calls/s, over 4 generator processes
mcp-inspector --cli https://example.com/mcp --method tools/call --tool-name search \
  --tool-arg query=mcp --load --load-concurrency 400 --load-rate 4000 \
  --load-duration 60 --load-workers 4
```

- **하나의 실행을 나눕니다.** CLI가 한 번 연결하므로 워커가 시작되기 전에 로그인이 이루어지고, 그런 다음 자신의 명령을 자식 프로세스 `n`개로 다시 실행합니다. 각 프로세스는 `--load-concurrency`, `--load-requests`, `--load-rate`를 균등하게 나누어 맡고 저장된 자격 증명만으로 연결합니다. 지속 시간, 워밍업, 시나리오, 인수 행 등 그 밖의 모든 것은 지정한 그대로 모든 워커에 적용됩니다.
- **하나의 요약으로 정확히 병합합니다.** 워커는 개수, 오류 집계, 지연 시간 히스토그램을 돌려보내고, CLI는 하나의 기록기가 모든 호출을 본 것처럼 병합합니다. 요약에 `"workers": n`이 추가되고, 임계값과 기준선은 병합된 결과를 판정합니다.
- **한 번의 중단이 모든 워커에 전달됩니다.** 워커 하나가 일찍 중단되면 CLI가 같은 `stoppedEarly` 이유로 나머지를 중단합니다. Ctrl+C는 모두 중단하고도 병합된 요약을 출력합니다. 워커가 완전히 실패하면, 나머지가 중단된 뒤 실행은 그 워커의 종료 코드(`load_worker_failed`)로 종료합니다.
- **속도와 조합은 프로세스 전체에서 유지됩니다.** 각 워커의 속도 격자에 오프셋을 주어 프로세스들이 하나의 균등한 간격으로 맞물리며, `{{seq}}`와 `{{worker}}`는 전체에서 고유하게 유지됩니다. 진행 줄은 모든 워커의 최신 보고를 합산하고 가장 느린 워커의 p50과 p99를 보여 주지만, 최종 요약의 지연 시간은 정확합니다.
- `n`은 `--load-concurrency`나 `--load-requests`를 넘을 수 없습니다. 각 워커가 자체 세션을 열므로 HTTP와 SSE 전용입니다. 단계적 부하, `--load-interval`, `--load-connections`, `--load-churn`, `--load-subscribe`, `--output`과 함께 사용할 수 없습니다. mcpdo의 실행은 자신이 보유한 연결에서 데몬 안에서 이루어지므로 mcpdo에는 `--load-workers`가 없습니다.

## mcpdo 연결에서

`mcpdo tools/call --load`는 `--output`과 `--load-workers`를 제외한 위의 모든 플래그를 받습니다. 기본 `--format text`는 CLI와 같은 읽기 쉬운 요약 표를 출력하며, 실행하는 동안 stderr에 진행 줄을 출력합니다. `--format json`은 다른 모든 mcpdo 명령처럼 `{ "result": … }` 봉투 없이 요약 객체 자체를 출력하고, 데몬에 진행 줄을 요청하지 않습니다. 임계값이나 기준선을 위반하면 요약을 출력한 뒤 CLI가 사용하는 것과 같은 봉투 `code`로 `10`으로 종료합니다.

데몬 연결에서의 실행은 다음과 같은 점이 다릅니다.

- **실행은 데몬 안에서** 연결의 활성 클라이언트로 이루어지며, 그 트랜스포트, 헤더, OAuth 토큰을 사용합니다. `mcpdo` 프로세스는 전체 실행에 대해 한 번만 왕복하므로, 긴 `--load-duration`이나 긴 스테이지 계단도 중간에 끊기지 않습니다. 연결의 요청 타임아웃은 여전히 각 호출에 적용됩니다.
- **파일은 데몬이 아니라 `mcpdo`가 읽습니다.** `--load-scenario`, `--load-args-file`, `--load-baseline` 경로는 현재 작업 디렉터리를 기준으로 합니다. 파싱된 내용이 실행과 함께 데몬으로 전달됩니다.
- **같은 연결의 이후 명령은 실행이 끝나기를 기다립니다.** 연결은 [한 번에 하나의 호출](mcpdo.md#addressing-a-connection)을 실행하며 부하 실행은 하나의 호출이므로, 실행 중에 보낸 `tools/list`는 실행이 끝나면 시작됩니다. 다른 연결과 이미 실행 중인 `logging/tail`이나 `resources/subscribe` 스트림은 영향을 받지 않습니다.
- **Ctrl+C는 실행을 끝냅니다.** 더 이상 호출이 시작되지 않고 진행 중인 호출은 취소되므로 연결이 즉시 비워집니다. 호출자가 사라졌으므로 요약은 출력되지 않습니다.
- **연결이 끊어지면 실행이 일찍 끝나며**, 완료된 부분의 요약에 `"stoppedEarly": { "reason": "connection_lost" }`가 표시됩니다. 연결이 끊어질 때 진행 중이던 호출은 `errors`로 집계되고 `errorMessages`에 `AbortError: load run stopped: <detail>`로 나타납니다. 연결은 유지되지만 호출이 계속 실패하는 서버는 CLI에서와 마찬가지로 `consecutive_errors`로 실행을 중단시킵니다. 다음 명령은 평소처럼 연결을 되살립니다.
- **추가 세션은 데몬 안에서 열립니다.** `--load-connections`, `--load-churn`, `--load-subscribers`는 저장된 자격 증명만 사용해 연결의 저장된 설정으로 세션을 열므로 먼저 연결하세요. 연결 자체의 클라이언트가 항상 첫 번째 세션입니다. 추가 세션은 `connections/list`에 나타나지 않으며 실행이 끝나면 닫힙니다.
- **실행 중인 `resources/subscribe` 스트림을 통해 이미 `--load-subscribe` 리소스를 구독 중인 연결**은 실행하는 동안 수신에 사용되고, 실행이 끝난 뒤에도 구독이 유지됩니다.
- **사용자 입력 요청은 취소됩니다.** 실행 중에는 어떤 호출에도 답변할 수 없으므로, 실행 중에 입력을 요청하는 서버는 각 요청이 취소되는 것을 보게 됩니다. 서버가 묻지 못하게 하려면 `connect --elicit off`를 사용하세요.
