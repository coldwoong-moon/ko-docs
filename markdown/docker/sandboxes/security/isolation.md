<!-- 원문: https://docs.docker.com/sandboxes/security/isolation/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 격리 계층

이 페이지에서는 로컬 샌드박스를 설명합니다. 클라우드의 동작과 제한 사항은 [로컬 샌드박스와 클라우드 샌드박스 비교](../local-and-cloud.md)를 참고하세요.

로컬 샌드박스에는 자체 Linux 커널과 Docker Engine이 있습니다. VM 안에서 sudo 접근 권한이 있더라도 에이전트는 공유한 작업 공간, 네트워크 연결 및 기타 통합을 통해서만 호스트 리소스를 사용할 수 있습니다.

## 하이퍼바이저 격리

모든 샌드박스는 자체 Linux 커널이 있는 경량 가상 머신(microVM) 안에서 실행됩니다. 호스트 커널을 공유하는 컨테이너와 달리 샌드박스 VM은 정의된 경계 밖의 호스트 프로세스, 파일, 리소스에 접근할 수 없습니다.

- **프로세스 격리:** 샌드박스마다 별도의 커널을 사용하며, VM 내부의 프로세스는 호스트와 다른 샌드박스에서 보이지 않습니다.
- **파일 시스템 격리:** 작업 공간 경로를 전달하거나, 현재 디렉터리를 기본값으로 사용하는 `sbx run`을 사용하면 호스트 작업 공간이 공유됩니다. 지원되는 에이전트 중 사용하지 않도록 설정하지 않은 에이전트의 경우 전용 [공유 스킬 저장소](../../sandboxes-cli/workflows/agent-skills.md)도 호스트와 공유됩니다. VM 파일 시스템의 나머지 부분은 재시작해도 유지되지만 샌드박스를 삭제하면 제거됩니다. 작업 공간 범위 밖을 가리키는 심볼릭 링크는 따라가지 않습니다.
- **전체 정리:** `sbx rm`으로 샌드박스를 제거하면 VM과 그 안의 모든 것이 삭제됩니다.

에이전트는 VM 안에서 sudo 권한이 있는 비 root 사용자로 실행됩니다. 격리를 담당하는 것은 VM 내부의 권한 분리가 아니라 하이퍼바이저 경계입니다.

### 호스트 클립보드

기본적으로 로컬 샌드박스의 프로세스는 호스트 클립보드에 텍스트를 쓸 수 없습니다. 이 접근 권한을 부여하려면 [`clipboard.textCopy`](../../sandboxes-cli/configuration/settings.md#clipboardtextcopy)를 켜세요. 이 설정이 켜져 있는 동안 샌드박스의 프로세스는 호스트 클립보드의 텍스트를 바꿀 수 있습니다. 이 설정을 켠 상태로 신뢰할 수 없는 코드를 실행한다면 호스트에 붙여넣기 전에 클립보드 내용을 확인하세요.

샌드박스의 프로세스는 호스트 클립보드 텍스트를 직접 읽을 수 없습니다. 호스트 터미널에 텍스트를 붙여넣으면 터미널이 이를 샌드박스에 입력으로 보냅니다. 이 설정이 꺼져 있어도 터미널에서 샌드박스 출력을 선택하여 복사할 수 있습니다. 클립보드 이미지는 [`clipboard.imagePaste`](../../sandboxes-cli/configuration/settings.md#clipboardimagepaste)를 참고하세요.

## 네트워크 격리

각 샌드박스에는 격리된 자체 네트워크가 있습니다. 샌드박스는 서로 직접 통신하거나 호스트와 네트워크를 공유할 수 없습니다. 정책으로 제어되는 연결을 통해 호스트에서 실행 중인 서비스에 접근하려면 [샌드박스에서 호스트 서비스에 접근하기](../../sandboxes-cli/workflows/development.md#accessing-host-services-from-a-sandbox)를 참고하세요.

모든 아웃바운드 TCP 트래픽은 네트워크 정책을 강제하는 호스트의 프록시를 통과합니다. 샌드박스는 클라이언트 구성에 따라 정방향 프록시 또는 투명 프록시를 통해 트래픽을 라우팅합니다. 둘 다 네트워크 정책을 강제합니다. 연결이 허용되거나 차단되는 방식은 [아웃바운드 네트워크 접근](../network-access.md)을 참고하세요. 정방향 프록시만 AI 서비스에 [자격 증명을 주입](../../sandboxes-cli/configuration/credentials/index.md)합니다.

아웃바운드 UDP는 기본적으로 비활성화되어 있습니다. [실험적 UDP 이그레스](../../ai-governance/local/network-rules.md#allow-outbound-udp)를 켜면 네트워크 정책이 그 대상을 제어합니다. ICMP는 차단됩니다. DNS 쿼리는 샌드박스의 내부 리졸버를 사용합니다. 리졸버는 거부 규칙이 해당 이름으로의 연결을 차단하더라도 허용 규칙이 그 이름과 일치하면 쿼리에 응답합니다. 자세한 내용은 [DNS 확인과 거부 규칙](../../ai-governance/local/network-rules.md#dns-resolution-and-deny-rules)을 참고하세요. TCP 연결은 정책 규칙이 대상과 일치할 때만 허용됩니다.

기본으로 허용되는 도메인은 [기본 보안 상태](defaults.md)를 참고하세요. 허용된 트래픽을 회사 프록시나 업스트림 프록시를 통해 전달하려면 [업스트림 프록시 구성하기](../../sandboxes-cli/configuration/upstream-proxy.md)를 참고하세요.

## Docker Engine 격리

에이전트는 이미지를 빌드하고, 컨테이너를 실행하고, Docker Compose를 사용해야 하는 경우가 많습니다. 호스트 Docker 소켓을 컨테이너에 마운트하면 에이전트가 환경 전체에 접근할 수 있게 됩니다.

Docker Sandboxes는 호스트와 격리된 별도의 [Docker Engine](../../engine/index.md)을 샌드박스 환경 안에서 실행하여 이 문제를 피합니다. 에이전트가 `docker build` 또는 `docker compose up`을 실행하면 해당 명령은 이 엔진에서 실행됩니다. 에이전트가 호스트 Docker 데몬에 접근할 수 있는 경로는 없습니다.

이 Docker Engine 경계는 샌드박스 VM 안에서 실행되는 프로세스에 적용됩니다. [MCP 게이트웨이](../../sandboxes-cli/mcp-gateway.md)를 통해 등록된 로컬 stdio MCP 서버에는 적용되지 않습니다. 이러한 서버는 샌드박스 VM 밖의 호스트에서 실행됩니다. 로컬 MCP 서버가 Docker 컨테이너를 시작하면 호스트의 Docker를 사용합니다.

에이전트와 샌드박스의 Docker Engine은 같은 VM에서 실행됩니다. 샌드박스의 Docker Engine을 통해 생성된 컨테이너도 VM 안에서 실행됩니다.

```mermaid
flowchart TB
  subgraph host["Host system"]
    subgraph hostd["Host Docker daemon"]
      hc["Your containers and images"]
    end
    subgraph vm["Sandbox (microVM)"]
      a["Agent"]
      subgraph e["Sandbox Docker engine"]
        c["Containers created by agent"]
      end
      a -->|"docker build / compose up"| e
    end
  end
  style host fill:#3b82f622,stroke:#3b82f6
```

## 작업 공간 격리

샌드박스를 만들 때 에이전트가 작업 공간을 받는 방식을 선택합니다.

- **마운트 없음**(`sbx create`에 경로 없음): 샌드박스가 호스트 작업 공간을 받지 않습니다. 에이전트는 샌드박스 자체의 파일 시스템에서 작업합니다.
- **직접 마운트**(`.` 같은 경로): 에이전트가 작업 트리에 대한 읽기-쓰기 접근 권한을 갖습니다. 에이전트의 편집과 호스트 파일 시스템 사이에 경계가 없습니다.
- **클론 모드**(`--clone`과 Git 경로): 저장소가 VM에 읽기 전용으로 마운트되고 에이전트는 VM 안의 비공개 클론에서 작업합니다. 에이전트의 편집은 페치하기 전까지 호스트에 도달하지 않습니다.

직접 마운트와 클론 모드 워크플로는 [Git 워크플로](../../sandboxes-cli/workflows/git.md)를 참고하세요.

### 마운트 없음

`sbx create`에서 작업 공간 경로를 생략하여 마운트 없는 샌드박스를 만든 다음 이름으로 연결합니다.

```console
$ sbx create --name scratch claude
$ sbx run --name scratch
```

에이전트는 샌드박스 템플릿의 기본 작업 디렉터리를 사용합니다. Docker가 제공하는 에이전트 템플릿은 `/home/agent/workspace`를 사용합니다. 템플릿에 사용 가능한 절대 경로 작업 디렉터리가 정의되어 있지 않으면 데몬이 이 경로를 사용합니다. 이곳의 파일은 샌드박스 안에 머물고, 중지하고 다시 시작해도 유지되며, 샌드박스를 제거하면 삭제됩니다. 마운트 없는 샌드박스는 호스트 프로젝트 디렉터리를 노출하지 않지만, 공유 스킬 저장소처럼 별도로 구성된 호스트 리소스는 여전히 마운트될 수 있습니다.

### 직접 마운트

작업 공간 경로를 전달하면 VM에 읽기-쓰기 마운트로 공유됩니다. 에이전트와 호스트는 같은 파일을 보며, 에이전트가 변경한 내용은 기록되는 즉시 호스트에 나타납니다. 경로를 전달하지 않으면 `sbx run`은 현재 디렉터리를 마운트합니다.

```console
$ sbx run claude
```

직접 마운트는 경로를 기준으로 접근을 강제합니다. 작업 공간 파일이 작업 공간 외부 파일에 대한 하드 링크이면 에이전트는 작업 공간 경로를 통해 원본 파일을 읽고 수정할 수 있습니다. 변경 사항은 승인된 작업 공간 외부의 링크를 포함하여 해당 파일의 모든 하드 링크에 영향을 줍니다. 파일 시스템 접근 정책은 같은 파일에 대한 다른 경로가 아니라 작업 공간 경로를 평가하므로 이러한 접근을 차단하지 않습니다. [클론 모드](#clone-mode)는 호스트 저장소를 읽기 전용으로 마운트하여 기본 작업 공간을 통한 쓰기를 방지합니다.

직접 마운트는 에이전트에 작업 공간에 대한 광범위한 쓰기 권한을 부여합니다. 에이전트는 다음을 포함한 작업 공간 파일을 생성, 수정, 삭제할 수 있습니다.

- 소스 코드와 구성 파일
- 빌드 파일(`Makefile`, `package.json`, `Cargo.toml`)
- Git 훅(`.git/hooks/`)
- CI 구성(`.github/workflows/`, `.gitlab-ci.yml`)
- IDE 구성(`.vscode/tasks.json`, `.idea/` 실행 구성)
- AI 프로젝트 구성과 설정(`.claude/`, `.codex/`)
- 숨김 파일, 셸 스크립트, 실행 파일

이러한 파일 중 일부는 커밋, 푸시, 빌드, IDE에서 프로젝트 열기 같은 일반적인 개발 작업을 할 때 코드를 실행합니다. 에이전트 세션이 끝난 뒤 이러한 작업을 하기 전에 항상 해당 파일을 검토하세요.

- Git 훅(`.git/hooks/`)은 커밋, 푸시 및 기타 Git 작업 시 실행됩니다. 이 파일은 `.git/` 안에 있어 `git diff` 출력에 나타나지 않으므로 `ls -la .git/hooks/`로 따로 확인하세요.
- CI 구성(`.github/workflows/`, `.gitlab-ci.yml`)은 푸시할 때 실행됩니다.
- 빌드 파일(`Makefile`, `package.json` 스크립트, `Cargo.toml`)은 빌드 또는 설치 단계에서 실행됩니다.
- IDE 구성(`.vscode/tasks.json`, `.idea/`)은 프로젝트를 열 때 작업을 실행할 수 있습니다.
- AI 프로젝트 구성과 설정(`.claude/settings.json`, `.codex/config.toml`)은 자동으로 실행되는 훅과 시작 명령을 정의할 수 있습니다.

#### 샌드박스 환경 파일

샌드박스 환경 파일은 호스트에서 사용자의 권한으로 실행되는 수명 주기 명령과 자격 증명 명령을 선언할 수 있습니다. 이러한 명령을 실행하기 전에 `sbx`는 환경 계획에 명령을 표시하고 승인을 요청합니다. 호스트 명령을 승인하기 전에 계획을 검토하세요.

파일 위치와 읽기 전용 보호는 [샌드박스 환경 파일](../../sandboxes-cli/configuration/environment-files.md#workspace)을 참고하세요.

!!! warning "Warning"

    샌드박스에서 수정된 작업 공간 파일은 신뢰할 수 없는 기여자의 풀 리퀘스트와 똑같이 다루세요. 호스트에서 신뢰하기 전에 검토해야 합니다.

### 클론 모드

[`--clone`](../../sandboxes-cli/usage.md#clone-mode)으로 샌드박스를 시작하면 에이전트는 호스트 저장소에서 직접 작업하지 않습니다. VM 안에서 완전한 root 권한이 있더라도 호스트의 `.git` 디렉터리, 작업 트리, 추적되는 파일을 수정할 수 없습니다.

!!! important "Important"

    클론 모드는 호스트 저장소를 수정으로부터 보호하지만 **열람으로부터 보호하지는 않습니다**. 저장소는 추적되지 않는 파일과 `.gitignore`로 제외된 파일을 포함하여 여전히 샌드박스에 읽기 전용으로 마운트됩니다. `.env` 같은 파일은 에이전트가 계속 읽을 수 있습니다. 시크릿은 작업 디렉터리 밖에 저장하거나 [자격 증명 격리](#credential-isolation)를 사용하세요.

```mermaid
flowchart LR
  subgraph host["Host repository (untouched)"]
    direction TB
    repo[".git/ + working tree"]
    remote["remote sandbox-&lt;name&gt;"]
  end
  subgraph vm["Sandbox VM"]
    direction TB
    mount["/run/sandbox/source<br/>(read-only bind mount)"]
    clone["private clone (RW)<br/>agent edits here"]
    upload["git upload-pack"]
  end
  repo -->|"read-only bind mount"| mount
  mount -->|"git clone"| clone
  clone --> upload
  upload -->|"git fetch via daemon socket"| remote
```

경계가 강제되는 방식은 다음과 같습니다.

- 저장소의 Git 루트는 `/run/sandbox/source`에 읽기 전용으로 마운트됩니다. 이 마운트는 추적되지 않는 파일과 `.gitignore`로 제외된 파일을 포함하여 작업 디렉터리 전체를 포함합니다. 에이전트가 VM 안에서 하는 어떤 작업도 이 마운트를 통해 다시 쓸 수 없지만, Git 루트 아래의 모든 파일은 샌드박스 안에서 읽을 수 있습니다. 여기에는 `.env`처럼 Git이 추적하지 않는 자격 증명 파일도 포함됩니다.
- 에이전트는 샌드박스 안에 있는 비공개 클론에서 작업합니다. 이 클론에는 자체 인덱스, 자체 참조, 자체 작업 트리가 있습니다. 클론에 쓴 내용은 호스트에 도달하지 않습니다.
- 호스트 저장소에는 샌드박스에서 커밋을 페치하기 위한 `sandbox-<sandbox-name>` Git 원격 저장소가 추가됩니다. 기본적으로 페치는 호스트 사용자로 제한된 데몬 소켓을 사용합니다. 페치하면 커밋이 호스트 저장소로 다운로드되며, 페치한 브랜치를 체크아웃하거나 병합하여 작업 트리로 가져올 변경 사항을 직접 선택합니다. 호환 모드와 원격 저장소 수명 주기에 대한 자세한 내용은 [샌드박스 원격 저장소 동작](../../sandboxes-cli/workflows/git.md#sandbox-remote-behavior)을 참고하세요.

실질적으로 보장되는 사항은 다음과 같습니다.

- 에이전트는 호스트에서 추적되는 파일이나 `.git/` 아래의 어떤 바이트도 수정할 수 없습니다. 침해되거나 버그가 있는 에이전트도 `.git/hooks/pre-commit`을 심거나, `.github/workflows/`를 변경하거나, 작업 트리에 변경 사항을 몰래 넣을 수 없습니다.
- 호스트와 샌드박스 안에서 동시에 실행되는 `git` 명령이 공유 `.git/index`나 공유 참조를 두고 경합할 수 없습니다. 쓰기 가능한 공유 Git 상태가 없기 때문입니다.
- 비공개 클론에는 자체 Git 구성이 있습니다. 에이전트는 읽기 전용 마운트를 통해 소스 저장소의 `.git/config`를 여전히 읽을 수 있으며, 여기에는 해당 파일에 저장된 자격 증명도 포함됩니다.

에이전트의 Git 활동과 호스트 저장소 사이에 강력한 경계가 필요할 때는 언제나 클론 모드를 사용하세요. 예를 들어 익숙하지 않은 에이전트를 실행하거나, 같은 저장소에서 여러 에이전트를 동시에 실행하거나, 에이전트가 작업하는 동안 작업 트리를 깨끗하게 유지하려는 경우입니다.

## 자격 증명 격리

에이전트가 프록시 관리형 API 키를 사용하면 호스트 프록시가 일치하는 HTTPS 요청에 키를 추가합니다. 저장된 키는 샌드박스 밖에 남아 있습니다.

샌드박스 안의 프로세스는 환경 변수나 접근 가능한 파일에 넣은 자격 증명을 읽을 수 있습니다. 일부 클라이언트는 OAuth 토큰에 직접 접근해야 하기도 합니다. 관리형 로그인과 OAuth 패스스루의 차이점은 [자격 증명 주입의 작동 방식](../credentials/injection.md)을 참고하세요.

SSH 에이전트 전달은 기본적으로 활성화되어 있습니다. 개인 키는 호스트에 남아 있지만, 샌드박스 안의 모든 프로세스가 전달된 에이전트에 인증하거나 데이터에 서명하도록 요청할 수 있습니다. Docker Sandboxes는 SSH 에이전트로 인식한 소켓만 전달합니다. 전달이 비활성화되어 있거나, 구성을 사용할 수 없거나, 선택한 소켓을 사용할 수 없으면 샌드박스는 SSH 에이전트를 받지 않습니다.

자격 증명을 저장하고 관리하는 방법은 [자격 증명](../../sandboxes-cli/configuration/credentials/index.md)을 참고하세요.
