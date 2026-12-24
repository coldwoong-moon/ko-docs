<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector/cli | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# CLI 클라이언트

MCP Inspector 스크립팅: 메서드, 출력 형식, 종료 코드, CI 레시피

CLI를 실행할 때마다 서버에 연결하고, `--method`로 지정한 단일 요청을 호출하고, 결과를 출력한 뒤 종료합니다. 그래서 CI 파이프라인, 셸 한 줄 명령, 서버 변경 사항을 즉시 확인해야 하는 코딩 에이전트에 적합합니다.

```bash
npx @modelcontextprotocol/inspector --cli node build/index.js --method tools/list
```

!!! tip "Tip"

    같은 서버에 여러 명령을 실행하거나, 한 세션에 걸친 흐름(작업, 구독, 사용자 입력 요청)을 실행하나요? [mcpdo 연결 클라이언트](mcpdo.md)는 한 번 연결한 뒤 명령 사이에 연결을 열어 둡니다.

아래 예제는 설치된 `mcp-inspector` 바이너리를 사용합니다. 전역으로 설치하지 않았다면 위와 같이 각 명령 앞에 `npx @modelcontextprotocol/inspector`를 대신 붙이세요.

## 서버 선택하기

CLI는 위치 인수 명령(stdio), `--server-url`(HTTP/SSE), 카탈로그나 설정 파일의 이름이 지정된 서버를 받습니다.

```bash
# stdio: everything positional is the command to spawn
mcp-inspector --cli node build/index.js --method tools/list

# HTTP
mcp-inspector --cli https://api.example.com/mcp --transport http --method tools/list

# From a file
mcp-inspector --cli --config ./mcp.json --server myserver --method tools/list
```

서버를 파일에서 가져오면 서버별 설정(헤더, 타임아웃, OAuth, [프로토콜 세대](protocol-eras.md), 루트)이 연결에 적용되며, TUI와 웹 클라이언트가 해석하는 것과 똑같이 해석됩니다. `--header` 플래그는 해당 실행에서 파일의 헤더를 재정의하지만 타임아웃과 OAuth는 그대로 둡니다.

`MCP_CATALOG_PATH`는 실행에 임시 대상과 `--config` 파일이 모두 없을 때만 기본 카탈로그를 지정합니다. 따라서 이를 내보내는 셸에서도 일회성 임시 호출이나 `--config` 호출을 실행할 수 있습니다.

이후 예제에서는 사용하는 형식을 `--transport` 또는 `--config`/`--server` 플래그와 함께 `<server>`로 줄여 표시합니다.

!!! note "Note"

    **설정 파일은 실행에 [루트](../../../../specification/2026-07-28/client/roots.md)를 지정하는 유일한 지속적인 방법입니다.** 루트 플래그는 없으며 CLI에는 `roots/set` 메서드가 없습니다. 서버에 설정된 루트는 연결할 때 알려지므로, `roots/list`를 호출하는 서버(허용된 디렉터리를 파악하기 위해 호출하는 `@modelcontextprotocol/server-filesystem` 등)가 이를 받습니다.

`--catalog`와 `--config`의 차이, `--` 구분자, 공유 서버 선택 플래그는 [설정과 플래그](configuration.md)를 참고하세요.

## 메서드

| `--method` | 함께 필요한 플래그 | 참고 |
| --- | --- | --- |
| `initialize` | 없음 | 연결만 하는 프로브입니다. `serverInfo`, `protocolVersion`, `capabilities`, `instructions`를 출력합니다. |
| `tools/list` | 없음 | `--strict`는 스키마 이식성 검사를 게이트로 바꿉니다([CI 게이트](#ci-gates) 참고). |
| `tools/call` | `--tool-name`, 그리고 선택적으로 `--tool-arg` / `--tool-args-json` | `--load`는 반복해서 호출합니다([부하 테스트](load-testing.md) 참고). |
| `resources/list` | 없음 | |
| `resources/read` | `--uri` | |
| `resources/templates/list` | 없음 | |
| `resources/directory/read` | `--uri`, 그리고 선택적으로 `--cursor` | 한 번에 한 페이지입니다. 이전 페이지의 `nextCursor`를 다시 전달하세요. |
| `prompts/list` | 없음 | |
| `prompts/get` | `--prompt-name`, 그리고 선택적으로 `--prompt-args` | |
| `logging/setLevel` | `--log-level` | 레거시 세대 전용입니다. 모던 서버는 대신 요청별로 선택합니다. |
| `skills/list` | 없음 | `--verify`는 반환된 스킬을 검사합니다([CI 게이트](#ci-gates) 참고). |
| `skills/get` | `--uri` | 같은 `--verify` 옵션을 사용합니다. |
| `events/list` | 없음 | 모든 페이지의 모든 이벤트 유형입니다([이벤트](#events) 참고). |
| `events/poll` | `--event-name`, 그리고 선택적으로 `--event-arg` / `--cursor` | 이벤트 유형 하나를 한 번 폴링합니다. |
| `servers/list` | 없음 | 무엇에도 **연결하지 않고** 카탈로그를 읽습니다. |
| `servers/show` | `--server` | 항목 하나에 대해 같은 작업을 합니다. |
| `servers/add` | `--server`, 그리고 위치 인수 대상 또는 `--server-url` | 연결하지 않고 카탈로그를 씁니다([카탈로그 편집하기](#editing-the-catalog) 참고). |
| `servers/edit` | `--server`, 그리고 변경할 내용 | 위와 같습니다. |
| `servers/remove` | `--server` | 위와 같습니다. |

종료되는 프로세스는 스트림을 열어 둘 수 없으므로, 스트림이나 세션 전용 메서드(예: `logging/tail`과 `events/stream`)는 거부됩니다.

각 메서드별 플래그(`--tool-name`, `--uri`, `--cursor`, `--event-name`, `--log-level` 등)는 그것을 받는 메서드에만 적용됩니다. 다른 메서드에 지정하면 조용히 무시되는 대신, 플래그가 속한 메서드의 이름을 알려 주는 사용법 오류(종료 코드 `1`)가 됩니다. `--cursor abc --method tools/list`는 매번 첫 페이지를 반환하는 대신 실패합니다.

임시 stdio 대상의 경우 CLI가 정의하지 않은 플래그는 서버 명령으로 전달됩니다. 철자가 틀린 Inspector 옵션처럼 보이면, CLI는 stderr에 이를 알리고(`warning: --tool-agr was passed to the server; did you mean --tool-arg?`) 그대로 실행합니다.

### 인수 전달하기

`--tool-arg`는 `key=value`를 받으며, 각 값의 타입은 도구의 입력 스키마가 결정합니다.

- `"type": "string"`으로 선언된 프로퍼티는 입력한 텍스트를 그대로 받습니다. `zip=10001`은 `"10001"`을, `version=1.10`은 `"1.10"`을 보냅니다.
- `number`, `integer`, `boolean`, `object`, `array` 프로퍼티는 JSON으로 파싱되므로, `count=1`은 `1`을, `options={"format":"json"}`은 객체를 보냅니다. 해당 타입으로 파싱되지 않는 값은 키 이름을 알려 주는 사용법 오류(종료 코드 `1`)입니다.
- 스키마가 선언하지 않은 키나 유니언 타입인 키는 파싱되면 JSON으로 파싱하고, 그렇지 않으면 텍스트로 보냅니다.
- `key=`는 빈 문자열입니다. 문자열 프로퍼티나 선언되지 않은 프로퍼티에는 `""`로 전송되며, 문자열이 아닌 타입이 지정된 프로퍼티에는 사용법 오류입니다.

값이 JSON으로 파싱되는 경우 ±2^53을 넘는 정수는 조용히 반올림되지 않고 거부됩니다. 문자열로 보내려면 프로퍼티를 문자열로 선언하거나 값을 따옴표로 감싸세요(`id='"12345678901234567890"'`).

```bash
mcp-inspector --cli <server> --method tools/call --tool-name mytool \
  --tool-arg key=value --tool-arg count=1 --tool-arg 'options={"format":"json"}'
```

`--tool-args-json`은 전체 인수 객체를 한 번에 받고 `key=value` 파싱을 건너뛰므로, `{"zip":"10001"}`은 숫자가 아니라 문자열 `"10001"`을 보냅니다. 문자열 값에는 스키마 변환이 여전히 적용되므로, 스키마가 그 프로퍼티를 문자열로 지정하거나 선언하지 않은 경우에만 문자열이 문자열로 유지됩니다. 두 플래그는 함께 사용할 수 없습니다.

```bash
mcp-inspector --cli <server> --method tools/call --tool-name mytool \
  --tool-args-json '{"zip":"10001"}'
```

`--prompt-args`도 `key=value`를 받지만, 프롬프트 인수는 항상 문자열이므로 각 값이 그대로 전송됩니다. `price=1.50`은 `"1.50"`을, `q=`는 `""`를 보냅니다.

## 출력

`--format text`(기본값)는 사람이 읽기 좋게 출력합니다. `--format json`은 배너 없이 단일 JSON 객체를 stdout에 내보내므로 전체 출력을 깔끔하게 파이프로 전달할 수 있습니다.

```bash
mcp-inspector --cli <server> --method tools/list --format json | jq '.result.tools[].name'
```

`-q` / `--quiet`는 실행을 결과만으로 줄입니다. 성공하면 stdout에 페이로드를, 실패하면 stderr에 오류 봉투를 출력합니다. 상태 줄, 권고성 경고, stdio 서버 자체의 stderr는 버리지만, 명시적으로 요청한 항목(`--strict` 보고서, `--oauth-debug` 추적)과 사람이 답해야 하는 OAuth 프롬프트는 유지합니다. 조용한 실행이 뚜렷하지 않은 이유로 실패하면 `--quiet` 없이 다시 실행하세요.

`--output <path>`는 결과를 stdout 대신 파일에 씁니다. `--output-format json`(기본값)은 전체 결과를 보기 좋게 정렬해 씁니다. `--output-format raw`는 텍스트 블록의 텍스트나, 단일 이미지, 오디오, blob 블록의 디코딩된 바이트를 쓰므로 이미지 도구의 결과가 볼 수 있는 파일로 저장됩니다. raw 형식은 `tools/call`과 `resources/read`에만 있습니다.

```bash
mcp-inspector --cli <server> --method tools/call --tool-name render_chart \
  --output chart.png --output-format raw
```

CLI가 서버에서 받아 출력하는 모든 것(도구와 서버 이름, 설명, 결과, 리소스, 오류 메시지)은 터미널에서 안전합니다. 사람이 읽는 텍스트의 제어 문자는 눈에 보이는 대체 문자로 바뀌고(ESC는 `␛`로 표시됨), JSON 출력에서는 `\uXXXX`로 이스케이프됩니다. 따라서 서버가 터미널을 다시 쓰거나, 클립보드를 설정하거나, 창 제목을 위조할 수 없으며, 파싱된 JSON은 바뀌지 않습니다.

`--completion bash|zsh|fish`는 `mcp-inspector`용 셸 자동 완성 스크립트를 출력하고 연결하지 않은 채 종료합니다. 예를 들어 `source <(mcp-inspector --cli --completion bash)`와 같이 사용합니다. 업그레이드한 뒤에는 새 플래그를 반영하도록 다시 생성하세요.

## MCP Apps 프로브하기

`--app-info`는 **도구를 호출하지 않고** 도구가 [MCP App](../../../../extensions/apps/overview.md) UI(`ui://` 리소스, CSP, 권한)를 포함하는지 보고합니다. 그래서 파이프라인은 무엇이든 호출하기 전에 브라우저가 필요한지 결정할 수 있습니다.

```bash
# One tool -> one JSON line
mcp-inspector --cli <server> --method tools/call --tool-name my_tool --app-info
# {"hasApp":true,"toolName":"my_tool","resourceUri":"ui://...","csp":{...},"permissions":{...}}

# Every tool -> NDJSON, one line each, over a single connection
mcp-inspector --cli <server> --method tools/list --app-info | jq -c 'select(.hasApp)'
```

종료 코드로 결과를 구별합니다. 앱이 있는 도구는 `0`, 앱이 없는 도구는 `2`, 없는 도구는 `5`로 종료하므로 오타가 "앱 없음"으로 오인되지 않습니다. 프로브 실패(읽을 수 없는 UI 리소스, 형식이 잘못된 `resourceUri`)는 중단하는 대신 `resourceError` 필드에 보고되므로, 잘못된 도구 하나가 전체 목록을 망치지 않습니다.

CLI는 앱을 렌더링할 수 없으므로 기본적으로 `initialize`에서 MCP Apps 확장을 알리지 않습니다. 앱 지원을 선언한 클라이언트에만 앱 도구를 노출하는 서버는 앱이 없는 것처럼 보입니다(종료 코드 `2`). 해당 실행에서 확장을 선언하려면 `--advertise-apps`를 추가하세요.

!!! note "Note"

    `tools/list --app-info`는 `--format`과 관계없이 항상 NDJSON(도구마다 한 줄)을 내보냅니다. `--format json`은 `tools/call --app-info`의 단일 도구 출력 형태만 바꿉니다.

## 이벤트

[Events 확장](../../../../extensions/events/overview.md)(`io.modelcontextprotocol/events`)은 2026-07-28 이후 프로토콜에만 있으므로 `--protocol-era modern`(또는 `protocolEra: "modern"`이 있는 카탈로그 항목)이 필요합니다. 이를 알리지 않는 서버나 레거시 연결에서는 두 메서드 모두 아무것도 보내지 않고 종료 코드 `1`과 코드 `events_unsupported`로 실패합니다.

```bash
# Every event type, across all pages
mcp-inspector --cli https://example.com/mcp --protocol-era modern --method events/list

# One poll: prints the events, the cursor to pass back next time,
# hasMore (poll again now) and nextPollMs (when to poll next)
mcp-inspector --cli https://example.com/mcp --protocol-era modern \
  --method events/poll --event-name deploy.completed \
  --event-arg region=us-west1 --cursor "$CURSOR"
```

`events/list`는 `x-mcp-header` 어노테이션이 유효하지 않아 제외한 유형을 `excluded` 아래에 보고합니다. `events/poll`은 폴링 루프가 아니라 단일 요청입니다. 스크립트는 각 결과의 `cursor`를 `--cursor`로 다시 전달해 루프를 구동합니다. `--cursor`가 없으면 폴링은 지금부터 시작하므로 그 전에 발생한 것은 반환하지 않습니다. `--event-arg` 값은 파싱되면 JSON으로 파싱하고, 그렇지 않으면 텍스트로 보냅니다. 알 수 없는 이름, 제외된 유형, 폴링 전달을 제공하지 않는 유형은 사용법 오류(종료 코드 `1`)입니다.

푸시 전달(`events/stream`)은 오래 유지되는 구독이므로 일회성 메서드가 아닙니다. 대신 [`mcpdo events/stream`](mcpdo.md#events)을 사용하세요.

## 도구 부하 테스트하기

`--load`는 도구 하나 또는 도구, 리소스, 프롬프트의 가중 조합을 반복적이고 동시적으로 호출하고, 결과 대신 지연 시간과 오류율 요약을 출력합니다. 모든 플래그, 요약의 필드, CI용 임계값, 그 밖의 실행 모드는 [부하 테스트](load-testing.md)에서 다룹니다.

```bash
# 20 calls in flight for 30 seconds; fail the job if p99 is above 250 ms
mcp-inspector --cli <server> --method tools/call --tool-name search \
  --tool-arg query=mcp --load --load-concurrency 20 --load-duration 30 --load-max-p99 250
```

완료된 실행은 오류율과 관계없이 `0`으로 종료합니다. 단, 임계값이나 기준선이 설정되어 있으면 위반 시 `10`으로 종료합니다. Ctrl+C는 완료된 부분의 요약을 출력하고 `130`으로 종료합니다.

## 종료 코드와 오류 봉투

0이 아닌 모든 종료 코드는 안정적인 실패 유형에 대응하므로, 호출자는 산문을 분석하지 않고도 *이유*에 따라 분기할 수 있습니다.

| 코드 | 의미 |
| --- | --- |
| `0` | 성공입니다. |
| `1` | 명령줄이 거부되었거나(`usage`: 형식이나 타입이 잘못된 `--tool-arg`, 유효하지 않은 JSON, 없거나 알 수 없거나 충돌하는 플래그, 지원하지 않는 URL 스킴), 예기치 않은 문제가 발생했습니다(`error`). 읽을 수 없는 시크릿 저장소의 `store_unavailable`이나 `events_unsupported`처럼 더 구체적인 코드가 있는 거부는 그 코드를 유지합니다. |
| `2` | 도구에서 MCP App을 찾지 못했습니다(`--app-info` 프로브). |
| `3` | 인증에 실패했거나 인증이 필요합니다. 401/403 또는 SDK 인가 오류(`auth_required`), 인가 서버의 OAuth 오류(`oauth_error`, 예: 거부된 동의나 `invalid_grant`), 기한까지 OAuth 콜백 없음(`oauth_timeout`), 거부된 단계적 인가(`step_up_declined`), 재인가 후에도 필요한 스코프가 부족함(`insufficient_scope`)이 해당합니다. |
| `4` | 서버에 연결할 수 없습니다(DNS, 연결 거부, 타임아웃, `fetch failed`). |
| `5` | 서버가 거부했습니다. `tools/call`이 `isError: true`를 반환했거나(`tool_is_error`), 도구를 찾지 못했거나(`tool_not_found`), 서버가 JSON-RPC 오류로 응답했습니다(`server_error`, 예: 알 수 없는 프롬프트나 서버에 없는 메서드). |
| `6` | `--strict`가 오류 심각도의 도구 스키마 이식성 문제를 발견했습니다. |
| `7` | `--verify`가 SEP-2640을 위반하는 스킬을 발견했습니다(적합성, 다이제스트, 크기 불일치). |
| `8` | `--verify`가 읽기 한도 안에서 모든 스킬을 검사하지 못했습니다. |
| `9` | `--verify --require-digests`가 다이제스트를 알리지 않는 스킬을 발견했습니다. |
| `10` | `--load` 실행이 [임계값](load-testing.md#thresholds)이나 [기준선](load-testing.md#comparing-against-a-baseline) 허용치를 위반했습니다. 요약이 먼저 출력되고, 봉투의 `code`는 `load_p99_exceeded`나 `load_regression`처럼 해당 검사의 이름을 나타냅니다. |
| `11` | 서버가 HTTP 429로 응답했습니다(봉투의 `code`는 `rate_limited`). 봉투에는 `method`도 있으며, 서버가 파싱할 수 있는 값을 보냈다면 `retryAfter`(전송된 그대로의 `Retry-After` 헤더)와 `retryAfterMs`도 있습니다. |
| `12` | OAuth 목적지 가드가 URL을 거부했습니다(`fetch_refused`). 링크 로컬 또는 클라우드 메타데이터 주소, http(s)가 아닌 스킴, 따르지 않는 리디렉션이 해당합니다. `4`와 달리 다시 시도해도 반복됩니다. |
| `13` | `skills/list --verify`에서 검증할 것이 없었습니다(`skills_empty`). 서버가 빈 카탈로그를 반환했습니다. 스킬이 없는데 "검증됨"이라고 하면 잘못된 통과가 되므로 0이 아닙니다. |
| `14` | stdio 서버가 시작되지 못했습니다(`server_exited`). 명령을 생성할 수 없었거나 응답하기 전에 종료되었습니다. 봉투 위에 출력된 서버 자체의 stderr가 진단 정보입니다. |
| `130` | `--load` 실행이 Ctrl+C나 SIGTERM으로 중단되었습니다(봉투의 `code`는 `interrupted`). 완료된 부분의 요약이 먼저 출력됩니다. |

0이 아닌 코드로 종료할 때마다 CLI는 **stderr에 한 줄의 JSON**도 씁니다.

```json
{
  "error": {
    "code": "auth_required",
    "message": "Unauthorized",
    "status": 401,
    "url": "https://api.example/mcp"
  }
}
```

봉투에는 항상 `code`와 `message`가 있고, 알고 있는 경우 `cause`(DNS 실패 같은 근본 오류), `status`(HTTP 상태), `url`도 있습니다. URL의 쿼리 문자열 시크릿은 가려집니다. `code`는 실패의 안정적인 이름으로, `usage`, `auth_required`, `oauth_error`, `unreachable`, `fetch_refused`, `server_exited`, `tool_not_found`, `tool_is_error`, `server_error`, `no_app`, `schema_unportable`, `store_unavailable`, `rate_limited`, 포괄적인 `error` 등이 있습니다.

일부 봉투는 스크립트가 분기에 사용할 수 있도록 `message`에서 구조화된 필드를 꺼내 놓습니다. `server_error`에는 서버의 `jsonRpcCode`(와 전송된 경우 `jsonRpcData`)가, `oauth_error`에는 인가 서버의 `oauthError`와 `oauthErrorDescription`이 있습니다.

한 줄이므로 호출자는 `2>&1 | tail -1 | jq .error`로 파싱할 수 있습니다.

`isError: true`를 반환하는 `tools/call`은 여전히 페이로드를 출력하지만 `5`로 종료하므로, 호출이 실패하면 `&&` 체인이 계속 진행되지 않습니다.

## 스크립트에서의 인가

기본적으로 CLI는 TUI와 같은 루프백 OAuth 흐름을 실행합니다. 브라우저를 열고 CI 작업으로는 완료할 수 없는 localhost 콜백을 기다립니다. 다음 두 플래그를 사용하면 비대화형 실행을 예측할 수 있습니다.

- `--stored-auth-only`: 대화형 OAuth나 단계적 인가를 절대 시작하지 않고 브라우저도 자동으로 열지 않습니다. 공유 저장소에 토큰이 있으면 사용하고, 없으면 `auth_required`로 즉시 실패합니다. CI에 필요한 플래그입니다.
- `--use-stored-auth`: 이 컴퓨터에서 웹 Inspector가 이미 얻은 토큰을 재사용하며, 리프레시 토큰이 저장되어 있으면 먼저 갱신합니다. URL로 토큰을 찾으므로 `--server-url`이 필요합니다.

둘 다 없고 stdin이나 stderr에 TTY가 없으면, CLI는 아무도 완료하지 않을 콜백을 15분 동안 기다리는 대신 `auth_required`로 빠르게 실패합니다.

로그인이 제대로 되지 않거나 서버에 bearer 토큰 이상의 것이 필요할 때는 다음 세 가지 플래그가 도움이 됩니다.

- `--oauth-debug`: 각 OAuth 단계(보호된 리소스 및 인가 서버 메타데이터, 클라이언트 등록, 인가 URL, 토큰 요청과 응답)를 실행되는 대로 stderr에 출력합니다. 요청과 응답마다 `[oauth]` 줄 하나를 출력하므로 문제가 생긴 단계가 마지막에 출력됩니다. 토큰, 코드, PKCE 검증값, 클라이언트 시크릿은 가려집니다. 저장된 토큰이 아직 유효한 실행은 OAuth 요청을 보내지 않으므로, 새 로그인을 추적하려면 `--relogin`을 추가하세요.
- `--relogin`: 연결하기 전에 이 서버의 저장된 OAuth 상태를 삭제합니다. 인가 서버가 취소 엔드포인트를 알리면 인가 서버에서 권한 부여도 취소합니다. 이를 건너뛰려면 `--no-revoke`를 추가하세요.
- `--dpop`: 이 실행에서 [DPoP](https://datatracker.ietf.org/doc/html/rfc9449)로 서버의 토큰을 발신자에 제한합니다. 임시 `--server-url`에서 이를 켜는 유일한 방법입니다(카탈로그 항목의 `oauth.dpop`은 자동으로 적용됨). 일반 bearer 토큰을 주입하는 `--use-stored-auth`와 함께 사용하면 거부됩니다. 저장된 토큰을 증명과 함께 제시하려면 대신 `--stored-auth-only --dpop`을 사용하세요.

전체 흐름, 웹에서 CLI로의 인계, `--print-handoff`는 [인가](authorization.md)를 참고하세요.

## 레시피

### CI에서 서버 검증하기

```bash
set -euo pipefail

# Fail the build if the server can't be reached or doesn't expose the tool
mcp-inspector --cli --config ./ci-servers.json --server my-server \
  --stored-auth-only --method tools/list --format json \
  | jq -e '.result.tools | map(.name) | index("get_weather")' > /dev/null
```

### CI 게이트

다음 플래그는 검사를 0이 아닌 종료 코드로 바꾸며, 각각 고유한 코드가 있어 작업에서 실패를 구별할 수 있습니다.

- `--strict`(`tools/list`와 함께): 도구 스키마 이식성 문제를 stderr에 전부 보고하고(경로, 문제, 제안하는 수정 방법), 오류 심각도인 문제가 하나라도 있으면 `6`으로 종료합니다. 이 플래그가 없으면 `tools/list`는 한 줄짜리 개수만 출력합니다. `--format json`에서는 발견 사항이 `schemaFindings`로 출력에 포함됩니다.
- `--verify`(`skills/list` 또는 `skills/get`과 함께): SEP-2640 적합성, 다이제스트, 프런트매터 검사를 실행하고, 스킬마다 JSON 보고서 하나를 stdout에 씁니다. 위반이 있으면 `7`, 모든 스킬을 검사하기 전에 읽기 한도로 중단되면 `8`, `skills/list`가 검사할 스킬을 반환하지 않으면 `13`으로 종료합니다. 한도는 `--skill-catalog-max-skills`와 `--skill-catalog-max-bytes`로 설정합니다.
- `--require-digests`(`--verify`와 함께): 다이제스트를 알리지 않는 스킬을 검증할 수 없음으로 보고하고 `0`으로 종료하는 대신 `9`로 종료합니다.
- `--load-max-error-rate`, `--load-max-p50`, `--load-max-p95`, `--load-max-p99`, `--load-min-throughput`(`--load`와 함께): 부하 실행의 요약을 출력한 다음, 실행이 한도를 위반하면 `10`으로 종료합니다. `--load-baseline`과 `--load-max-regression`을 함께 사용하면 저장된 실행보다 나빠진 실행에 대해 같은 동작을 합니다. [임계값](load-testing.md#thresholds)과 [기준선과 비교하기](load-testing.md#comparing-against-a-baseline)를 참고하세요.

```bash
mcp-inspector --cli <server> --method tools/list --strict > /dev/null
mcp-inspector --cli <server> --method skills/list --verify --require-digests
mcp-inspector --cli <server> --method tools/call --tool-name get_weather --load --load-requests 200 --load-max-p99 500
```

### 실패 유형에 따라 분기하기

```bash
if out=$(mcp-inspector --cli "$URL" --transport http --method tools/list 2>err.json); then
  echo "$out"
else
  case $? in
    3) echo "needs auth: run the web inspector once to sign in" ;;
    4) echo "server unreachable" ;;
    *) jq .error < err.json ;;
  esac
fi
```

### UI가 있는 모든 도구 스모크 테스트하기

```bash
mcp-inspector --cli "$URL" --transport http --method tools/list --app-info \
  | jq -r 'select(.hasApp) | .toolName'
```

### 연결하지 않고 카탈로그 검사하기

```bash
mcp-inspector --cli --catalog ~/.mcp-inspector/mcp.json --method servers/list
mcp-inspector --cli --catalog ~/.mcp-inspector/mcp.json --method servers/show --server my-server
```

!!! warning "Warning"

    `servers/show`는 시크릿이 담긴 필드(`env` 값, 민감한 헤더, OAuth 클라이언트 시크릿)를 가리지만, 서버 `url`에 포함된 자격 증명(userinfo나 쿼리 토큰)이나 stdio `args`에 포함된 자격 증명은 **제거하지 않습니다**. 이슈에 붙여 넣기 전에 원시 URL과 `detail` 필드를 민감한 정보로 취급하세요.

### 카탈로그 편집하기

`servers/add`, `servers/edit`, `servers/remove`는 무엇에도 연결하지 않고 카탈로그를 씁니다. 웹 클라이언트의 서버 목록과 같은 코드를 거치므로, `env` 값과 클라이언트 시크릿은 UI에서 입력할 때와 똑같이 [시크릿 저장소](configuration.md#where-secrets-are-stored)에 저장되고, 실행 중인 웹 클라이언트가 변경 사항을 반영합니다.

```bash
# Add: the positional target or --server-url describes the entry, not a server to connect to
mcp-inspector --cli node build/index.js -e API_KEY=secret --method servers/add --server my-server

# Edit: change the target, -e, --cwd, --header, or --protocol-era, turn on --dpop, or rename it
mcp-inspector --cli --method servers/edit --server my-server --rename my-renamed-server

# Remove the entry and its stored secrets
mcp-inspector --cli --method servers/remove --server my-renamed-server
```

쓰기 가능한 카탈로그(`--catalog`, `MCP_CATALOG_PATH`, 기본값)에만 쓸 수 있으며 `--config`는 거부됩니다. 메모리 내 시크릿 저장소를 사용하는 경우, 실행이 끝나면 시크릿이 사라지므로 `-e` 값을 제공하는 쓰기(와 `--rename`)는 거부됩니다.

## 프록시

원격 HTTP/SSE 서버로의 연결은 통상적인 프록시 변수를 따릅니다. `HTTPS_PROXY` / `HTTP_PROXY`(와 소문자 형식)는 프록시를 선택하고 `NO_PROXY`는 호스트를 제외합니다. Inspector 전용 플래그는 필요하지 않으며, 프록시 에이전트는 지연 로드되므로 프록시가 없는 실행에는 비용이 들지 않습니다. 웹 클라이언트의 백엔드도 마찬가지입니다.
