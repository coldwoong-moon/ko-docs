<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/sdk-and-cli/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# SDK와 CLI로 Redis Iris 설정하기

redis-iris SDK와 iris CLI를 설치하고 Redis Cloud 또는 자체 관리형 배포에 연결합니다.

[`redis-iris`](https://pypi.org/project/redis-iris/) 패키지는 모든 Redis Iris 서비스를 위한 Python 소프트웨어 개발 키트(SDK)이며, 서비스를 만들고 키를 발급하고 연결을 확인하는 `iris` 명령줄 인터페이스(CLI)도 포함합니다. 에이전트는 `IRIS_*` 환경 변수만 읽으므로 같은 코드가 Redis Cloud와 자체 관리형 배포에서 모두 실행됩니다.

서비스의 빠른 시작부터 시작하세요. [Agent Memory](https://redis.io/docs/latest/develop/ai/context-engine/agent-memory/quickstart/), [Agent Playbooks](https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/quickstart/), [Context Gateway](https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/quickstart/), [Intent Router](https://redis.io/docs/latest/develop/ai/context-engine/intent-router/quickstart/) 또는 [Lens](https://redis.io/docs/latest/develop/ai/context-engine/lens/quickstart/)가 있습니다. 이 페이지에서는 이들이 공유하는 설정을 다룹니다.

`redis-iris`는 Python과 CLI를 다룹니다. JavaScript와 TypeScript의 경우 각 서비스에 자체 `@redis-iris/*` npm 패키지가 있으며, 해당 서비스의 빠른 시작에 나와 있습니다.

## SDK와 CLI 설치하기

둘 다 Python 3.11 이상이 필요합니다.

```bash
python -m pip install redis-iris   # the SDK, in your project's virtual environment
pipx install redis-iris            # the iris CLI, in its own environment
iris --version
```

## 에이전트 설정

코딩 에이전트용 [Redis 에이전트 스킬](https://github.com/redis/agent-skills)을 설치하세요.

```bash
npx skills add redis/agent-skills
```

그런 다음 에이전트에 요청하세요. 예를 들어 "이 앱에 Redis Agent Memory를 추가해 줘."라고 합니다.

## 명령의 형태 알아보기

모든 명령은 형태가 같습니다. 공유 옵션은 서비스 이름 앞에 옵니다.

```bash
iris [shared options] <service> <noun> <verb> [arguments] [options]
```

예를 들어 다음 명령은 FAQ 폴더를 플레이북에 동기화합니다.

```bash
iris --json --profile suite agent-playbooks faqs sync ./faqs --publish changed
```

| 부분 | 역할 | 하는 일 |
|---|---|---|
| `--json --profile suite` | 공유 옵션 | 결과를 하나의 JSON 값으로 출력하고 `iris.toml`의 `suite` 프로필을 사용합니다. |
| `agent-playbooks` | 서비스 | Agent Playbooks를 대상으로 합니다. |
| `faqs sync` | 명사와 동사 | 플레이북의 FAQ를 파일과 일치시킵니다. |
| `./faqs` | 인수 | 동기화할 FAQ 파일의 폴더입니다. |
| `--publish changed` | 옵션 | 변경된 각 FAQ의 새 버전을 게시합니다. 다른 FAQ는 게시된 버전을 유지합니다. |

| 서비스 그룹 | 관리하는 대상 |
|---|---|
| `agent-memory` | Agent Memory 저장소, 메모리, 세션 |
| `agent-playbooks` | Agent Playbooks, FAQ, 스킬, 제안, Agent Memory에서의 추출 |
| `context-gateway` | Context Gateway, 그 Upstream과 도구 정책, 도구 호출 |
| `intent-router` | Intent Router, 인텐트, 예시, 일치 |
| `identity` | 모든 서비스의 에이전트 키: 나열, 교체, 폐기 |

`--json`은 하나의 JSON 값을 출력하고, `--no-input`은 절대 입력을 요청하지 않으며, `--profile`은 구성 프로필을 선택합니다. 각 명령의 옵션은 `iris <service> <noun> <verb> --help`를 실행하여 확인하세요.

`iris --help`는 모든 서비스 그룹을 나열하고, 어느 수준에서든 `--help`는 해당 수준의 명령을 나열하므로, CLI 자체가 레퍼런스입니다.

## Redis Cloud에서 설정하기

Redis Cloud에서는 [Redis Cloud 콘솔](https://cloud.redis.io/)이 서비스와 키를 만들고 CLI가 연결을 확인합니다. 이 단계에서는 Agent Playbooks를 사용합니다. 다른 Redis Iris 서비스도 자체 콘솔 페이지와 `IRIS_<SERVICE>_*` 변수를 사용하여 같은 단계를 따릅니다. 각 부분이 어떻게 맞물리는지 먼저 보려면 [Redis Iris 개념](concepts/index.md)을 읽어 보세요.

1. [플레이북을 만들고](https://redis.io/docs/latest/operate/iris/agent-playbook/create-playbook/) **Ready** 상태가 될 때까지 기다립니다.
1. 플레이북 페이지에서 **Connect**를 선택합니다. **Endpoint**와 **Playbook ID**를 복사합니다.
1. 런타임 검색을 위해 `read` 권한이 있는 [API 키를 만듭니다](https://redis.io/docs/latest/operate/iris/agent-playbook/create-playbook/#give-an-agent-access). 작성 빠른 시작에는 `write`와 `publish` 권한이 있는 별도의 키가 필요합니다. 콘솔은 각 키를 한 번만 표시합니다.
1. 값을 `.env` 파일에 저장합니다.

    ```bash
    IRIS_AGENT_PLAYBOOKS_URL=<agent-endpoint>
    IRIS_AGENT_PLAYBOOKS_PLAYBOOK_ID=<playbook-id>
    IRIS_AGENT_PLAYBOOKS_API_KEY=<agent-api-key>
    ```

1. 선택 사항이지만 권장합니다. 클라우드 프로필이 있는 `iris.toml`을 만들고 `.env`에 `IRIS_PROFILE=cloud`와 `IRIS_CONFIG=./iris.toml`을 추가합니다. 하나의 `iris.toml`에 사용하는 모든 Redis Iris 서비스의 URL이 들어 있으므로 CLI와 SDK가 이를 함께 관리하며, 배포를 전환하려면 프로필 하나만 전환하면 됩니다.

    ```toml
    [profiles.cloud]
    kind = "cloud"

    [profiles.cloud.agent_playbooks]
    url = "<agent-endpoint>"
    ```

1. 값을 로드하고 에이전트 키로 연결을 확인합니다.

    ```bash
    set -a; source .env; set +a
    iris agent-playbooks health
    ```

    동작하는 플레이북은 `status: READY`를 보고합니다.

## 자체 관리형 배포에서 설정하기

자체 관리형 배포에서는 CLI가 운영자 토큰으로 서비스와 키를 만듭니다. 각 토큰은 배포의 정적 관리자 토큰이거나 ID 공급자의 액세스 토큰입니다.

이 절의 Playbooks 명령을 사용하려면 Playbooks 컨트롤 플레인, 데이터 플레인, Identity Service가 이미 배포되어 있어야 합니다. CLI는 배포를 설치하지 않습니다.

서비스는 공유 Redis Helm 저장소 [https://helm.redis.io/ai](https://helm.redis.io/ai)에서 Kubernetes에 배포됩니다. 각 서비스에는 자체 관리형 안내서가 있습니다.

- [자체 관리형 Agent Memory](https://redis.io/docs/latest/operate/iris/agent-memory/self-managed/)
- [자체 관리형 Agent Playbooks](https://redis.io/docs/latest/operate/iris/agent-playbook/self-managed/)
- [자체 관리형 Context Gateway](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/)
- [자체 관리형 Intent Router](https://redis.io/docs/latest/operate/iris/intent-router/self-managed/)
- [자체 관리형 Lens](https://redis.io/docs/latest/operate/iris/lens/self-managed/)(베타)
- 모든 자체 관리형 서비스가 에이전트 키에 사용하는 [Identity Service](https://redis.io/docs/latest/operate/iris/identity-service/)

1. 배포용 프로필이 있는 `iris.toml`을 만듭니다. 이 파일에는 URL만 들어 있습니다.

    ```toml
    [profiles.suite]
    kind = "self-managed"

    [profiles.suite.agent_playbooks]
    service_url = "<playbook-service-url>"
    url = "<playbook-data-plane-url>"
    identity_url = "<identity-service-url>"
    ```

1. 운영자 토큰을 `.env.admin` 파일에 넣습니다. 에이전트의 `.env`에는 넣지 마세요.

    ```bash
    IRIS_CONFIG=./iris.toml
    IRIS_PROFILE=suite
    IRIS_AGENT_PLAYBOOKS_SERVICE_TOKEN=<service-token>
    IRIS_AGENT_PLAYBOOKS_IDENTITY_TOKEN=<identity-token>
    ```

1. 토큰을 로드하고 모의 실행을 합니다. 모의 실행은 아무것도 보내지 않으며, `missing: nothing`은 실제 실행에 필요한 모든 자격 증명과 URL이 있다는 뜻입니다.

    ```bash
    set -a; source .env.admin; set +a
    iris agent-playbooks service create --name support-playbook --dry-run
    ```

1. 플레이북을 만듭니다. CLI는 에이전트 키를 발급하고 URL, ID, 키를 `.env`에 씁니다. 키는 절대 출력하지 않습니다.

    ```bash
    iris agent-playbooks service create --name support-playbook --write-env .env
    ```

1. 서비스부터 에이전트 키를 사용한 읽기까지 모든 구간을 확인합니다.

    ```bash
    set -a; source .env; set +a
    iris agent-playbooks service check "$IRIS_AGENT_PLAYBOOKS_PLAYBOOK_ID" --env-file .env
    ```

Agent Memory, Context Gateway, Intent Router도 자체 `service create` 옵션을 사용하여 같은 단계를 따릅니다.

## 프로필과 자격 증명 구성하기

CLI는 각 설정을 다음 중 그 설정을 지정한 첫 번째 항목에서 가져옵니다. 순서는 명령 옵션, 환경 변수, `iris.toml`에서 선택한 프로필, 파일의 공유 테이블, 내장 기본값입니다.

| 프로필의 키 | 의미 |
|---|---|
| `kind` | `self-managed`(기본값) 또는 `cloud` |
| `service_url` | CLI가 호출하는 서비스의 컨트롤 플레인 |
| `url` | 에이전트가 호출하는 데이터 플레인. CLI가 이 값을 `.env`에 씁니다 |
| `identity_url` | 이 서비스의 키를 발급하는 Identity Service |
| `database_id` | Agent Memory 전용: `--database`와 `service.yaml` 모두 데이터베이스를 지정하지 않을 때 `service create`가 저장소를 넣는 데이터베이스. 기본값은 `1` |
| `[profiles.<name>.identity]` `url`, `tenant` | 모든 서비스가 공유하는 Identity Service와 그 테넌트 |

`iris.toml`에는 절대 비밀 정보를 넣지 않습니다. 이 파일에 토큰이나 API 키가 있으면 CLI가 종료 코드 2로 중지됩니다. 토큰과 키는 환경 변수 또는 CLI가 쓰는 파일에서만 가져옵니다.

## 추가 정보

- [PyPI의 redis-iris](https://pypi.org/project/redis-iris/)
- [Redis Iris 개념](concepts/index.md)
