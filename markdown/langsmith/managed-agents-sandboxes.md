<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-sandboxes | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agents에 샌드박스 추가하기

관리형 에이전트의 격리된 파일 시스템과 셸을 구성합니다.

샌드박스는 관리형 에이전트가 파일을 다루고, 코드를 실행하고, 명령을 실행할 수 있는 격리된 파일 시스템과 셸을 제공합니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

샌드박스 선언을 `sandbox/` 아래에 둡니다. 스냅샷을 프로비저닝하려면 `sandbox/setup.sh`를 추가하거나 [`sandbox/Dockerfile`로 빌드](#build-from-a-dockerfile)하세요. 둘 중 하나만 사용하세요.

```text
my-agent/
  agent.py
  sandbox/
    __init__.py
    setup.sh   # optional
```

전체 프로젝트 구성은 [프로젝트 구조](managed-agents-project-structure.md)를 참고하세요.

## 샌드박스 구성하기

에이전트가 파일을 쓰거나, 코드를 실행하거나, 셸 명령을 실행해야 할 때 샌드박스를 사용합니다.

`mda init`이 샌드박스 선언을 스캐폴딩합니다. LangSmith Managed Agents는 `sandbox/` 디렉터리가 있는 동안에만 샌드박스를 활성화합니다.

`mda init`은 `setup.sh`를 만들지 않습니다. 스냅샷에 패키지를 설치하거나, 트리를 복제하거나, 그 밖에 이미지를 변경해야 하면 직접 이 파일을 추가하세요.

Managed Agents는 이 백엔드에 [LangSmith Sandboxes](sandboxes.md)를 사용합니다. 재사용은 스레드 범위입니다. 스레드가 샌드박스에 바인딩되면 Managed Agents는 이를 교체하지 않습니다. 그 샌드박스가 외부에서 삭제되거나 교체되면 이후의 샌드박스 작업은 `SandboxMissingError`로 실패합니다. 새 작업 공간이 필요하면 새 스레드를 시작하세요.

`define_sandbox`로 샌드박스를 선언합니다.

```python title="sandbox/__init__.py"
from managed_deepagents import define_sandbox

sandbox = define_sandbox(
    idle_ttl_seconds=600,
    default_timeout=600,
)
```

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| `idle_ttl_seconds` | `600` | 샌드박스와 그 내용이 삭제되기까지의 비활성 시간(초)입니다. 삭제하면 복구할 수 없습니다. |
| `default_timeout` | `600` | 각 명령에 허용되는 시간(초)입니다. |

## 실행별로 옵션 결정하기

샌드박스 리졸버는 현재 실행의 런타임에서 생성 옵션과 프록시 구성을 선택합니다. 실행들이 컴파일된 그래프를 공유하지만 서로 다른 샌드박스 리소스가 필요할 때 사용하세요.

!!! note

    샌드박스 `resolve`에는 `managed-deepagents>=0.10.7`이 필요합니다.

Managed Agents는 `execute`를 제공할지 판단하는 첫 모델 호출을 포함해, 실행에서 샌드박스를 처음 사용할 때 `resolve`를 호출합니다. 결과는 컴파일된 그래프가 아니라 그 실행에 캐싱됩니다. 스키마와 상태 검사는 리졸버를 호출하지 않습니다. 샌드박스 자체는 작업에 필요할 때만 열립니다.

이 예제는 실행 컨텍스트가 `large`를 설정하면 리소스를 추가합니다. 그렇지 않으면 선언된 옵션을 유지합니다. 에이전트의 [컨텍스트 스키마](managed-agents-agent-definition.md#select-configuration-per-run)에 `large`를 선언하세요.

```python title="sandbox/__init__.py"
from managed_deepagents import ManagedServerRuntime, define_sandbox

def resolve_sandbox(runtime: ManagedServerRuntime):
    execution = runtime.execution_runtime
    context = execution.context if execution is not None else None
    if context is not None and context.get("large"):
        return define_sandbox(vcpus=8, mem_bytes=16 * 1024**3)
    return define_sandbox()

sandbox = define_sandbox(
    idle_ttl_seconds=600,
    default_timeout=600,
    resolve=resolve_sandbox,
)
```

리졸버는 현재 실행의 컨텍스트와 채널을 포함해 [에이전트 팩토리](managed-agents-agent-definition.md#select-configuration-per-run)와 같은 런타임을 받습니다. 동기여야 합니다. 일반 옵션 객체가 아니라 샌드박스 정의를 반환하세요.

그 실행에서 샌드박스를 비활성화하려면 `None`을 반환합니다. `default_timeout`과 `api_key`는 반환하는 정의가 아니라 선언하는 `define_sandbox`에 설정하세요. 반환된 `proxy_config`는 규칙을 병합하지 않고 선언된 프록시 구성을 대체합니다.

그 밖에 반환된 옵션은 키별로 선언된 옵션을 재정의합니다. 반환된 정의는 또 다른 `resolve`를 선언하거나 프록시에 사용자 소유 연결 참조를 추가할 수 없습니다. 그런 참조는 바깥 선언에 두세요. 리졸버가 샌드박스를 비활성화하면 모델에 `execute` 도구가 없고, 파일 시스템 작업은 대신 실행 상태를 사용합니다.

생성 옵션은 스레드의 기존 샌드박스 크기를 바꾸거나 교체하지 않습니다. 이후 실행이 다른 리소스를 선택하면 Managed Agents는 기존 샌드박스를 재사용하고 경고를 기록합니다. 새 생성 옵션을 사용하려면 새 스레드를 시작하세요. 마운트를 바꾸면 별도의 샌드박스 바인딩이 선택됩니다.

프로젝트에 `sandbox/setup.sh`가 있으면 반환된 베이크 기반은 선언된 기반과 일치해야 합니다. 베이크된 레시피 스냅샷을 사용하려면 베이크 기반을 생략하세요. 기반이 다르면 설정 스크립트를 건너뛰지 않고 실행이 실패합니다.

## 샌드박스 프록시 구성하기

샌드박스 프록시는 일치하는 아웃바운드 요청에 헤더를 주입하고 샌드박스가 접근할 수 있는 대상을 제어합니다. 프록시는 샌드박스 밖에서 실행되므로, 샌드박스 코드는 자격 증명을 다루지 않고도 인증된 API를 호출할 수 있습니다.

예를 들어 샌드박스에서 OpenAI API를 호출하려면 LangSmith 워크스페이스 시크릿에 `OPENAI_API_KEY`를 저장하고 다음 프록시 규칙을 구성합니다.

```python title="sandbox/__init__.py"
from managed_deepagents import define_sandbox

sandbox = define_sandbox(
    proxy_config={
        "rules": [
            {
                "name": "openai-api",
                "match_hosts": ["api.openai.com"],
                "headers": [
                    {
                        "name": "Authorization",
                        "type": "workspace_secret",
                        "value": "Bearer {OPENAI_API_KEY}",
                    },
                ],
            },
        ],
    },
)
```

구성 옵션과 네트워크 제한은 [샌드박스 인증 프록시](sandbox-auth-proxy.md)를 참고하세요.

### 프록시 헤더에서 연결 사용하기

샌드박스에서 [연결](managed-agents-connections.md)을 사용해 CLI 명령과 API 요청을 인증합니다.

예를 들어 현재 사용자로서 샌드박스에서 GitHub API를 호출하려면 먼저 `github` 연결을 만든 다음 프록시를 구성합니다.

```python title="sandbox/__init__.py"
from managed_deepagents import bearer, connections, define_sandbox

github = connections.get("github", {"type": "user"})

sandbox = define_sandbox(
    proxy_config={
        "rules": [
            {
                "name": "github-api",
                "match_hosts": ["api.github.com"],
                "headers": [{"name": "Authorization", "value": bearer(github)}],
            },
        ],
        "access_control": {"allow_list": ["api.github.com"]},
    },
)
```

연결 참조를 헤더 값으로 사용하거나, `bearer(ref)` 또는 `basic(username, ref)`로 형식을 지정하세요. 연결 값에는 헤더의 `type`을 생략하세요. LangSmith Managed Agents가 이를 `opaque`로 설정합니다.

## 스냅샷 프로비저닝하기

`sandbox/setup.sh`가 있으면 `mda deploy`와 `mda dev`가 스크립트를 한 번 실행하고 그 결과 환경을 스냅샷으로 저장합니다. 복제한 저장소와 설치한 패키지처럼 그 실행에서 변경한 내용은 스냅샷에 유지됩니다. 새 스레드는 `setup.sh`를 실행하는 대신 그 스냅샷을 복제합니다. 스냅샷은 `setup.sh`가 바뀔 때까지 재사용되며, 바뀌면 다시 빌드됩니다.

스크립트는 `bash -e`로 실행됩니다. 0이 아닌 종료 코드는 스냅샷과 배포 또는 `mda dev` 세션을 실패시킵니다. LangSmith는 라이브 배포를 실패한 스냅샷으로 업데이트하지 않습니다. 이전에 성공한 스냅샷이 계속 사용됩니다.

```bash title="sandbox/setup.sh"
#!/usr/bin/env bash
set -euo pipefail

apt-get update && apt-get install -y jq
mkdir -p /workspace
```

배포가 전달하는 프로젝트 `.env` 값은 `setup.sh`가 실행될 때 환경 변수로 사용할 수 있습니다. 예를 들어 비공개 저장소를 복제하는 데 쓰는 토큰이 있습니다. 스냅샷을 복제하는 스레드 샌드박스는 이 변수를 물려받지 않습니다. `setup.sh`가 실행되는 동안 파일 시스템에 시크릿을 쓰지 마세요. 디스크에 있는 것은 모두 모든 스레드 이미지의 일부가 됩니다.

`setup.sh`를 편집하고 다시 배포해도 라이브 스레드의 `/workspace`는 지워지지 않습니다. 그 샌드박스들은 이미 가진 파일을 유지합니다. 새 스레드는 새 스냅샷을 복제합니다.

## Dockerfile로 빌드하기

`sandbox/Dockerfile`은 새 스레드 샌드박스가 사용하는 스냅샷을 빌드합니다. Docker 빌드 단계나 이미지에 복사할 파일이 필요하면 `setup.sh` 대신 사용하세요.

!!! note

    샌드박스 Dockerfile 빌드와 비공개 `FROM` 이미지에는 `mda` CLI v0.10.7 이상이 필요합니다. 아래 선언에는 `managed-deepagents>=0.10.7`을 사용하세요.

샌드박스 선언을 유지하고 Dockerfile을 추가합니다.

```dockerfile title="sandbox/Dockerfile"
FROM python:3.12-slim
RUN apt-get update && apt-get install -y jq
RUN mkdir -p /workspace
```

`mda deploy`나 `mda dev`를 실행해 레시피를 빌드합니다. Managed Agents는 `sandbox/` 빌드 컨텍스트를 임시 LangSmith 빌더에 업로드하고, 이미지를 빌드하고, 스냅샷을 캡처합니다. 로컬 Docker 데몬이나 빌드된 이미지를 게시할 레지스트리가 필요하지 않습니다.

Dockerfile이 레시피의 전부입니다. `sandbox/setup.sh`나 명시적인 스냅샷 또는 Docker 이미지 베이크 기반과 함께 사용할 수 없습니다. 설정 명령은 `RUN` 명령에 넣고 기반은 `FROM`으로 선택하세요.

### 빌드 컨텍스트 준비하기

`COPY`와 `ADD` 경로는 프로젝트 루트가 아니라 `sandbox/`를 기준으로 합니다. 필요한 파일을 모두 그 디렉터리 아래에 넣으세요.

- **무시 파일**: `sandbox/.dockerignore`를 사용해 업로드와 레시피 다이제스트에서 파일을 제외합니다. `sandbox/Dockerfile.dockerignore`가 있으면 이것이 우선합니다.
- **환경 파일**: Managed Agents는 `.env` 파일과 선택된 환경 파일을 업로드에서 제외합니다. 빌드 컨텍스트나 Dockerfile에 다른 시크릿을 넣지 마세요.
- **업로드 크기**: 기본 한도는 컨텍스트 파일 내용 200MiB입니다. MiB 정수 단위로 한도를 바꾸려면 `MDA_SANDBOX_MAX_UPLOAD_MB`를 설정하세요.
- **파일 시스템 용량**: Python에서 `fs_capacity_bytes`를, TypeScript에서 `fsCapacityBytes`를 설정한다면 정수 리터럴이나 최상위 상수를 사용하세요. 이 값이 빌드된 스냅샷의 크기를 정합니다.

포함된 파일의 내용, 경로, 실행 비트를 바꾸면 레시피 다이제스트가 바뀌고 다시 빌드됩니다. 바뀌지 않은 레시피는 스냅샷을 재사용합니다. 다시 배포해도 기존 스레드에 이미 바인딩된 샌드박스는 교체되지 않습니다.

### 비공개 기본 이미지 가져오기

`registry` 선언은 비공개 `FROM` 이미지를 가져올 때 인증합니다. 기반은 샌드박스 선언이 아니라 Dockerfile에 설정하세요.

```dockerfile title="sandbox/Dockerfile"
FROM ghcr.io/acme/agent-base:1
RUN mkdir -p /workspace
```

```python title="sandbox/__init__.py"
from managed_deepagents import define_sandbox

sandbox = define_sandbox(
    registry={
        "url": "ghcr.io",
        "username": "octocat",
        "password_env": "GHCR_TOKEN",
    },
)
```

프로젝트의 `.env`나 프로세스 환경에 `GHCR_TOKEN`을 넣습니다. Managed Agents는 자격 증명을 빌드 인수나 명령줄 값이 아니라 임시 빌더의 Docker 구성으로 보냅니다. 빌드가 끝나면 빌더를 삭제합니다. 자격 증명은 내보낸 이미지에 포함되지 않으며 실행 중인 Agent Server로 전달되지도 않습니다. Dockerfile 빌드는 배포 소유의 Host 레지스트리를 만들지 않습니다.

## 베이크 기반 선택하기

베이크 기반이 없으면 LangSmith의 기본 샌드박스 템플릿이 출발점입니다. 다른 것에서 시작하려면 다음 중 정확히 하나를 설정하세요.

| 옵션 | 용도 |
| --- | --- |
| `snapshot_name` | LangSmith 스냅샷 이름입니다. 태그를 사용할 수 있습니다. |
| `snapshot_id` | LangSmith 스냅샷 ID입니다. |
| `docker_image` | 게시된 Docker 이미지입니다. |

```python title="sandbox/__init__.py"
from managed_deepagents import define_sandbox

sandbox = define_sandbox(
    idle_ttl_seconds=600,
    docker_image="python:3.12-slim",
)
```

비공개 이미지의 경우 이미지와 `registry`를 전달합니다. LangSmith Managed Agents는 베이크할 때 배포 소유의 Host 레지스트리를 만들거나 업데이트합니다. 변수 이름만 컴파일되며, 자격 증명 값은 빌드나 스냅샷에 들어가지 않습니다.

`password_env`에 비밀번호의 변수 이름을 지정합니다.

```python title="sandbox/__init__.py"
from managed_deepagents import define_sandbox

sandbox = define_sandbox(
    docker_image="ghcr.io/acme/agent-base:1",
    registry={
        "url": "ghcr.io",
        "username": "octocat",
        "password_env": "GHCR_TOKEN",
    },
)
```

프로젝트의 `.env`나 프로세스 환경에 `GHCR_TOKEN`을 넣습니다. 베이크가 끝난 뒤 Managed Agents는 그 값을 실행 중인 Agent Server로 전달하지 않습니다.

## 에이전트가 샌드박스를 사용하는 방식

에이전트는 [`ls`](https://docs.langchain.com/oss/python/deepagents/tools#built-in-harness-tools), [`read_file`](https://docs.langchain.com/oss/python/deepagents/tools#built-in-harness-tools), [`write_file`](https://docs.langchain.com/oss/python/deepagents/tools#built-in-harness-tools), [`edit_file`](https://docs.langchain.com/oss/python/deepagents/tools#built-in-harness-tools), [`delete`](https://docs.langchain.com/oss/python/deepagents/tools#built-in-harness-tools), [`glob`](https://docs.langchain.com/oss/python/deepagents/tools#built-in-harness-tools), [`grep`](https://docs.langchain.com/oss/python/deepagents/tools#built-in-harness-tools) 같은 기본 제공 파일 시스템 도구를 사용하고, [`execute`](https://docs.langchain.com/oss/python/deepagents/tools#built-in-harness-tools)로 셸 명령을 실행합니다. [지침](managed-agents-instructions.md)을 사용해 에이전트가 어디에서 작업해야 하고 무엇을 수정하면 안 되는지 지정하세요.

## 코드에서 샌드박스 파일 읽고 쓰기

[직접 작성한 도구](managed-agents-tools.md)와 [미들웨어](managed-agents-middleware.md)는 `runtime.backend`를 통해 샌드박스 파일 시스템에 접근합니다. 에이전트에게 파일을 가져오라고 프롬프트하는 대신 자체 코드에 파일이 필요할 때 사용하세요.

!!! note

    `runtime.backend`에는 `managed-deepagents>=0.8.0`이 필요합니다.

타입이 지정된 인터페이스를 받으려면 `runtime` 매개변수에 어노테이션을 붙입니다.

```python title="tools/report.py"
from langchain.tools import tool
from managed_deepagents import ManagedDeepAgentRuntime

@tool(parse_docstring=True)
def write_report(summary: str, runtime: ManagedDeepAgentRuntime) -> str:
    """Write a summary to the sandbox and return its path.

    Args:
        summary: Report body to store.
    """
    if runtime.backend is None:
        raise RuntimeError("write_report requires a sandbox")
    result = runtime.backend.write("/workspace/report.txt", summary)
    if result.error:
        raise RuntimeError(result.error)
    return "/workspace/report.txt"
```

각 작업은 현재 실행을 처리하는 스레드의 샌드박스에 바인딩되므로, `/workspace/report.txt`를 읽는 두 스레드는 각자의 사본을 봅니다. 백엔드는 지연 확인되며, 이를 전혀 건드리지 않는 도구는 샌드박스를 프로비저닝하지 않습니다.

### 사용할 수 있는 작업

| 메서드 | 용도 |
| --- | --- |
| `ls(path)` | 디렉터리를 나열합니다. |
| `read(file_path, offset, limit)` | 텍스트를 읽습니다. 기본값은 2000줄입니다. |
| `write(file_path, content)` | 텍스트를 쓰며 기존 파일을 대체합니다. |
| `edit(file_path, old_string, new_string, replace_all)` | 부분 문자열을 제자리에서 바꿉니다. |
| `delete(file_path)` | 파일을 제거합니다. |
| `grep(pattern, path, glob, max_count)` | 파일 내용을 검색합니다. |
| `glob(pattern, path)` | 경로를 일치시킵니다. |
| `execute(command, timeout)` | 셸 명령을 실행합니다. |
| `upload_files(files)` | `(path, bytes)` 쌍에서 원시 바이트를 씁니다. |
| `download_files(paths)` | 주어진 경로의 원시 바이트를 읽습니다. |

모든 메서드에는 `aread`, `awrite`, `adownload_files`처럼 `a` 접두사가 붙은 비동기 버전이 있습니다.

인수와 반환 타입은 Deep Agents 백엔드 계약에서 옵니다. [백엔드](https://docs.langchain.com/oss/python/deepagents/backends)를 참고하세요.

### 바이너리 파일 전송하기

`upload_files`와 `download_files`는 원시 바이트를 옮기므로 이미지, 아카이브, 그 밖에 텍스트 작업으로 손상될 수 있는 모든 파일에 적합합니다. 다운로드는 요청한 각 경로의 바이트를 반환합니다.

```python title="tools/checksum.py"
import hashlib

from langchain.tools import tool
from managed_deepagents import ManagedDeepAgentRuntime

@tool(parse_docstring=True)
def checksum_file(file_path: str, runtime: ManagedDeepAgentRuntime) -> str:
    """Return the SHA-256 checksum of a sandbox file.

    Args:
        file_path: Absolute path inside the sandbox.
    """
    if runtime.backend is None:
        raise RuntimeError("checksum_file requires a sandbox")
    result = runtime.backend.download_files([file_path])[0]
    if result.error or result.content is None:
        raise RuntimeError(result.error or "file_not_found")
    return hashlib.sha256(result.content).hexdigest()
```

업로드는 파일마다 하나씩 경로와 내용의 쌍을 받습니다.

```python
uploaded = runtime.backend.upload_files([("/workspace/logo.png", payload)])
if uploaded[0].error:
    raise RuntimeError(uploaded[0].error)
```

각 결과에는 `path`와 `error`가 있고, 다운로드에는 `content`도 있습니다. 실패하면 `error`는 `file_not_found`, `permission_denied`, `is_directory`, `invalid_path` 중 하나이며 다운로드한 `content`는 비어 있습니다. 전송이 성공했다고 가정하지 말고 `error`를 확인하세요.

### 제한 사항

`runtime.backend`는 샌드박스만 다룹니다. [Context Hub](managed-agents-context-hub.md)로 가는 경로가 없으므로 [스킬](managed-agents-skills.md), [지침](managed-agents-instructions.md), [메모리](managed-agents-memory.md)에는 이를 통해 접근할 수 없습니다.

샌드박스가 없으면 `runtime.backend`는 `None`입니다. 도구가 배포된 뒤에 프로젝트가 `sandbox/`를 제거할 수 있으므로 호출하기 전마다 확인하세요.

`delete`, `upload_files`, `download_files`는 설치된 백엔드에 의존하며, 백엔드가 구현하지 않으면 예외가 발생합니다. 루트 `glob`은 샌드박스를 프로비저닝하지 않고 오류를 반환합니다.

## 샌드박스 비활성화하기

프롬프트, 메모리, 도구만 필요한 에이전트처럼 샌드박스를 사용하지 않으려면 `sandbox/` 디렉터리를 삭제합니다.

기존 배포의 경우 `mda delete`로 배포를 삭제하면 그 배포와 연결된 관리형 샌드박스, `{deployment}--setup-*` 레시피 스냅샷, 그리고 있는 경우 배포 소유 레지스트리도 삭제됩니다.

## 배포

LangSmith Managed Agents는 샌드박스의 이름 지정, 레시피 베이크, 재사용, 복구, 정리를 책임집니다. 지속되는 각 스레드는 현재 레시피 스냅샷에서 복제한 자체 샌드박스를 받습니다. 플랫폼 수준의 수명 주기 세부 사항은 [샌드박스](sandboxes.md)를 참고하세요.

## 샌드박스를 사용하는 경우

| 목표 | 사용할 것 |
| --- | --- |
| 격리된 환경에서 파일 쓰기, 코드 실행, 셸 명령 실행 | 샌드박스 |
| 여러 스레드에 걸쳐 지속되는 지식 저장 | [메모리](managed-agents-memory.md) |
| 파일 시스템 없이 항상 적용되는 동작 | [지침](managed-agents-instructions.md) |

자세한 내용은 [프로젝트 구조](managed-agents-project-structure.md)를 참고하세요. 배포 전에 더 큰 샌드박스 스냅샷을 게시하는 프로젝트는 [디자인 에이전트 템플릿](managed-agents-design-agent.md)을 참고하세요.
