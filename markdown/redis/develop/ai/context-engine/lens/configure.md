<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/lens/configure/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Lens 구성하기

Lens SDK 설정, API 키, 콘텐츠 캡처, OpenTelemetry 통합, TLS를 구성합니다.

환경 변수, `lens.init()` 또는 `LensSettings`로 Redis Iris 소프트웨어 개발 키트(SDK)의 Lens 모듈을 구성합니다. Lens는 첫 Lens 또는 Iris 서비스 호출에서 환경 변수를 한 번 읽습니다. 나중에 설정한 변수를 적용하려면 `lens.init()`을 호출하세요.

## 설정

| 변수 | `LensSettings` 필드 | 설명 |
| -------- | -------------------- | ----------- |
| `IRIS_LENS_ENDPOINT` | `endpoint` | `https://iris.example.com`과 같은 Iris 호스트입니다. SDK는 이 호스트의 `/iris/data/v1beta1/lens/v1/traces`로 턴을 보냅니다. 이 값을 설정하면 Lens가 켜집니다. |
| `IRIS_LENS_API_KEY` | `api_key`(환경에서만 읽음) | 내보낼 때마다 보내는 수집 키입니다. |
| `IRIS_LENS_AGENT_ID` | `agent_id` | 이 프로세스의 기본 에이전트 ID입니다. `lens.turn(agent_id=...)`이 이를 재정의합니다. |
| `IRIS_LENS_SERVICE_NAME` | `service_name` | 모든 단계에 기록되는 서비스 이름입니다. |
| `IRIS_LENS_ENABLED` | `enabled` | `false`이면 엔드포인트가 설정되어 있어도 Lens를 꺼 둡니다. |
| `IRIS_LENS_CAPTURE_CONTENT` | `capture_content` | Lens가 프롬프트, 완성, 검색된 텍스트를 캡처할지 여부입니다. 기본값은 `true`입니다. |

코드에서 Lens를 구성하려면 `Iris`에 `LensSettings`를 전달합니다. 키는 여전히 `IRIS_LENS_API_KEY`에서 가져옵니다.

```python
from redis_iris import Iris, IrisSettings
from redis_iris.lens import LensSettings

settings = LensSettings(endpoint="<iris-host>", agent_id="support-bot")
iris = Iris(IrisSettings(lens=settings))
```

빈 변수는 설정되지 않은 것으로 간주되어 기본값이 적용됩니다. `IRIS_LENS_CAPTURE_CONTENT`는 예외로, 빈 값이면 캡처가 꺼집니다.

## 고급 설정

| 변수 | 설명 |
| -------- | ----------- |
| `IRIS_LENS_HOST_SPANS` | `false`이면 Lens가 꺼져 있는 동안 Iris 서비스 단계가 자체 트레이서에 들어가지 않게 합니다. 기본값은 `true`입니다. |
| `IRIS_LENS_HOST_CAPTURE_CONTENT` | 자체 트레이서로 보내는 Iris 서비스 단계에 텍스트를 포함할지 여부입니다. 기본값은 `false`입니다. |
| `IRIS_LENS_AUTO_INSTRUMENT` | `false`이면 Iris 서비스 단계를 끄고 `lens.init()`이 모델 호출을 추적하지 않게 합니다. |
| `IRIS_LENS_INSTRUMENT_AGENT_MEMORY` | `false`이면 Agent Memory 단계를 끕니다. |
| `IRIS_LENS_INSTRUMENT_PLAYBOOK` | `false`이면 Agent Playbooks 단계를 끕니다. |
| `IRIS_LENS_INSTRUMENT_THREADS` | `false`이면 `lens.init()`이 Python 스레드 간에 턴을 전달하지 않게 합니다. |
| `IRIS_LENS_OWN_PROVIDER` | `false`이면 Lens가 전역 OpenTelemetry 트레이서 공급자를 설치하지 않게 합니다. |
| `IRIS_LENS_DROP_SCOPES` | Lens가 절대 내보내지 않는 OpenTelemetry 계측 스코프 이름의 쉼표로 구분된 목록입니다. 기본 목록을 대체하므로 유지하려는 기본값도 포함하세요. |
| `IRIS_LENS_DROP_REDIS_COMMANDS` | Lens가 절대 내보내지 않는 Redis 명령의 쉼표로 구분된 목록입니다. |
| `IRIS_LENS_STRICT` | `true`이면 세션 ID가 없을 때 `lens.turn()`에서 오류가 발생합니다. |
| `IRIS_LENS_AUTH_HEADER` | 수집 키를 전달하는 헤더입니다. 기본값은 `Authorization`이며 `Bearer <key>` 형식입니다. |
| `IRIS_LENS_ALLOW_INSECURE` | `true`이면 루프백 주소가 아닌 `http://` 엔드포인트를 허용합니다. |

Lens는 자체 익스포터를 사용합니다. `OTEL_EXPORTER_OTLP_*` 변수는 읽지 않습니다. 프록시와 인증서 번들은 `HTTPS_PROXY`, `NO_PROXY`, `SSL_CERT_FILE`에서 가져옵니다.

## API 키와 스코프

Lens 키는 다음 세 가지 스코프 중 하나를 가집니다.

| 스코프 | 용도 |
| ----- | ---------- |
| `ingest` | Lens로 턴을 보내는 에이전트. |
| `read` | Lens 사용자 인터페이스(UI)에서 또는 읽기 애플리케이션 프로그래밍 인터페이스(API)로 턴을 읽는 사람과 도구. |
| `full` | 둘 다. |

에이전트는 키를 `IRIS_LENS_API_KEY`로 보냅니다. 읽기 클라이언트는 `LENS_API_KEY`에서 키를 읽습니다. 에이전트마다 별도의 수집 키를, 읽는 주체마다 읽기 키를 부여하세요. 한 에이전트의 키가 유출되더라도 다른 에이전트를 중단하지 않고 그 키를 폐기하거나 교체할 수 있습니다. Redis Cloud에서는 [콘솔에서 키를 만듭니다](https://redis.io/docs/latest/operate/iris/lens/create-lens/#create-api-keys). 자체 관리형에서는 관리자가 [키를 만듭니다](https://redis.io/docs/latest/operate/iris/lens/self-managed/authentication/#create-api-keys).

## 콘텐츠 캡처 제어하기

Lens로 텍스트를 보내지 않으려면 `IRIS_LENS_CAPTURE_CONTENT=false`를 설정하세요. Lens는 다른 계측이 추가한 프롬프트와 완성 텍스트도 내보내기 전에 제거합니다. Lens가 보관하는 내용은 [콘텐츠 캡처](concepts.md#content-capture)를 참고하세요.

## 기존 OpenTelemetry 설정과 함께 Lens 사용하기

Lens는 OpenTelemetry를 기반으로 하며 애플리케이션에 이미 있는 추적과 함께 동작합니다.

- 애플리케이션에 트레이서 공급자가 있으면 Lens는 거기에 자체 프로세서를 추가합니다. 애플리케이션이 턴 안에서 기록하는 단계도 Lens로 내보내집니다.
- 애플리케이션에 트레이서 공급자가 없으면 Lens가 하나를 설치합니다. 이를 막으려면 `IRIS_LENS_OWN_PROVIDER=false`를 설정하세요.
- Lens 단계는 공급자의 다른 프로세서에도 도달하므로 기존 관찰 가능성 도구에 나타납니다.
- Lens가 꺼져 있는 동안에도 Iris 서비스 단계는 텍스트 없이 자체 트레이서로 전달됩니다. 기존 도구는 Lens 엔드포인트가 구성되어 있지 않아도 Iris의 지연 시간과 오류를 볼 수 있습니다.

## TLS로 연결하기

Lens는 전송 계층 보안(TLS)을 통해 턴을 보내므로 `https://` 엔드포인트를 사용하세요. Lens는 서버 인증서를 검증하고 리디렉션을 절대 따르지 않으므로, 키와 캡처된 콘텐츠는 설정한 엔드포인트로만 전달됩니다.

로컬 테스트에서는 `localhost`와 같은 루프백 주소에 `http://`를 사용할 수 있습니다. 다른 곳에서 `http://`를 허용하려면 `IRIS_LENS_ALLOW_INSECURE=true`를 설정하세요.
