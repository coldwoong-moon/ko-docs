<!-- 원문: https://docs.langchain.com/langsmith/fleet/computer-use | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 컴퓨터 사용

Fleet 에이전트에 연결된 영구 가상 컴퓨터에서 코드를 실행하고, 파일을 관리하고, 인증된 API를 호출합니다.

컴퓨터 사용은 Fleet 에이전트에 격리된 가상 컴퓨터에 대한 접근 권한을 제공합니다. 에이전트는 언어 모델에 자격 증명을 노출하지 않고 코드를 작성하고 실행하고, 파일을 관리하고, 패키지를 설치하고, 인증된 외부 API를 호출할 수 있습니다.

!!! note

    컴퓨터 사용은 [Plus 및 Enterprise 플랜](https://www.langchain.com/pricing)에서 사용할 수 있습니다.

## 컴퓨터 모드

에이전트의 대화 스레드 사이에서 가상 컴퓨터를 공유하는 방식을 선택합니다.

| 모드 | 설명 |
|------|-------------|
| **Shared computer** | 모든 스레드가 하나의 컴퓨터를 공유합니다. 파일 시스템, 설치된 패키지, 실행 중인 프로세스가 스레드 사이에 유지됩니다. 파일, 종속성, 환경 설정이 대화 사이에 누적되기를 원할 때 이 모드를 선택하세요. 공유 컴퓨터는 자동으로 삭제되지 않습니다. |
| **Computer per thread** | 각 스레드가 격리된 자체 컴퓨터를 가지며, 새로운 상태로 시작하고 유휴 상태가 되면 보관됩니다. 소프트웨어 엔지니어링 에이전트처럼 쓰기가 많은 작업을 병렬로 많이 실행하는 워크로드나, 스레드가 서로의 상태를 보지 않아야 하는 경우에 이 모드를 선택하세요. |

## 컴퓨터 사용 구성하기

!!! warning

    컴퓨터 모드는 에이전트를 만들 때 설정하며 이후에는 변경할 수 없습니다. 모드를 전환하려면 새 에이전트를 만드세요.

1. **Create agent 대화 상자 열기**

    [Fleet](https://smith.langchain.com/agents) 왼쪽 내비게이션의 **My Agents**에서 클릭하여 **Create with AI** 또는 **Blank agent**를 선택합니다. 에이전트의 이름을 입력합니다.

2. **컴퓨터 사용 활성화하기**

    **Should your agent use a computer?**에서 **Yes**를 선택한 다음 **Shared computer** 또는 **Computer per thread**를 선택합니다. **No**(기본값)를 선택하면 컴퓨터 접근 권한 없이 에이전트가 만들어집니다.

3. **기본 스냅샷 설정하기(선택 사항)**

    **Advanced**를 펼쳐 새 컴퓨터에 사용할 **Snapshot**을 선택합니다.

4. **에이전트 만들기**

    **Create Agent**를 클릭합니다.

## 접근 프로필

접근 프로필을 사용하면 언어 모델에 자격 증명을 노출하거나 컴퓨터에 시크릿을 저장하지 않고도 에이전트가 컴퓨터에서 인증된 외부 API를 호출할 수 있습니다. 일치하는 호스트로 나가는 HTTP 요청은 전달되기 전에 구성된 자격 증명을 주입하는 프록시를 거칩니다.

### 프로필 구성하기

각 프로필은 서비스 프리셋, 사용자 지정 규칙, 클라우드 서명, 네트워크 제어를 결합할 수 있습니다.

- **서비스 선택**: OAuth 서비스(GitHub, Slack, Google, Linear 등)와 API 키 서비스(OpenAI, Anthropic, Google Gemini 등)의 미리 빌드된 카드를 선택합니다. 각 카드는 서비스의 호스트와 헤더를 미리 채웁니다. 워크스페이스에 구성된 서비스만 나타납니다.
- **사용자 지정 규칙**: 목록에 없는 서비스의 규칙을 **Show advanced options** 아래의 **Custom rule** 카드로 추가합니다. **Match Hosts**를 지정하고(`*`를 와일드카드로 사용, 예: `*.example.com`) **Connection**(OAuth) 또는 **Workspace Secret**(정적 API 키)을 선택합니다. `{access_token}` 또는 `{value}` 같은 자리 표시자로 **Inject Headers**를 구성합니다(예: `Authorization: Bearer {access_token}`).
- **클라우드 접근**: 워크스페이스 시크릿으로 클라우드 API 요청에 서명하려면 **Show advanced options** 아래에서 **AWS access** 또는 **GCP access**를 활성화합니다.
- **네트워크 범위**: **Show advanced options** 아래에서 아웃바운드 트래픽을 제어합니다. **None (all traffic allowed)**(기본값), **Allow List (block all except listed)**, **Deny List (allow all except listed)** 중에서 선택합니다.

### 누구의 자격 증명이 사용되는지

접근 프로필이 주입하는 자격 증명은 프로필을 만든 사람이 아니라 규칙의 소스 유형과 에이전트의 [ID](agent-identity.md)에 따라 달라집니다.

| 소스 유형 | 사용자별 에이전트 | 공유 에이전트 |
| --- | --- | --- |
| **Workspace secret**(API 키 서비스, AWS, GCP) | 모든 사용자가 공유하는 워크스페이스의 시크릿 | 모든 사용자가 공유하는 워크스페이스의 시크릿 |
| **Connection**(GitHub, Slack, Linear 같은 OAuth 서비스) | 에이전트를 실행하는 사람의 연결된 계정 | 에이전트 자체의 연결된 계정 |

**사용자별** 에이전트의 예약된 실행에서 Fleet은 스케줄을 만든 사람의 계정을 사용합니다. 이메일 트리거에는 메일함을 연결한 사용자의 계정을 사용합니다. Slack이나 Teams의 경우 Fleet이 발신자를 에이전트를 실행할 수 있는 LangSmith 사용자와 일치시킬 수 있으면 발신자의 계정을 사용합니다. 그렇지 않으면 Fleet이 메시지를 거부합니다.

사용자별 Connection 열은 각 실행에 자체 컴퓨터가 있을 때 적용됩니다. **Shared computer** 모드에서는 스레드가 하나의 프록시 구성을 공유하므로 OAuth 자격 증명이 사용자별로 격리되지 않습니다.

!!! warning

    **Shared computer** 모드는 에이전트를 실행하는 모든 사용자 사이에서 파일, 실행 중인 프로세스, 단일 프록시 구성을 공유합니다. OAuth 접근 프로필을 연결하고 팀원과 공유하는 **사용자별** 에이전트에는 **Computer per thread** 모드를 사용하세요.

### 접근 프로필 추가하기

접근 프로필을 만들어 에이전트에 연결하는 방법은 다음과 같습니다.

1. **접근 프로필 만들기**

    [Fleet](https://smith.langchain.com/agents)에서 **Computers** > **Access profiles**로 이동하여 **Create profile**을 클릭합니다. **Profile Name**을 입력하고, 서비스를 선택하거나 사용자 지정 규칙을 추가한 다음 저장합니다.

2. **에이전트에 프로필 연결하기**

    에이전트를 열고 **Computer** 섹션으로 이동하여 **Access profiles**에서 프로필을 선택합니다. 이 패널에서 직접 새 프로필을 만들 수도 있습니다.

3. **변경 사항 저장하기**

    **Save changes**를 클릭합니다.

## 컴퓨터 수명 주기

각 에이전트에는 컴퓨터가 활성 상태로 유지되는 시간과 중지된 후 보관되는 기간을 제어하는 두 가지 수명 주기 설정이 있습니다. [설정 팝오버에서 둘 다 구성](#configure-lifecycle-and-snapshot)하세요.

- **Idle timeout**: 이 시간 동안 컴퓨터가 명령을 받지 않으면 일시 중지되고 디스크가 보관됩니다. 에이전트는 나중에 데이터 손실 없이 같은 컴퓨터를 재개할 수 있습니다. 기본값: **15분**.
- **Stopped computer cleanup**: 컴퓨터가 이 기간 동안 중지되어 있으면 모든 디스크 데이터와 함께 영구적으로 삭제됩니다. 기본값: **14일**.

!!! note

    **Stopped computer cleanup**은 **Computer per thread** 모드에만 적용됩니다. 공유 컴퓨터는 자동으로 삭제되지 않습니다.

## 기본 스냅샷 선택하기

스냅샷은 컴퓨터를 부팅하는 데 사용하는 디스크 이미지입니다. 스냅샷을 선택하지 않으면 Fleet은 플랫폼 기본값인 `system/default:latest`를 사용합니다. 현재 기본값은 `ubuntu:26.04`에서 시작하며 Python 3, Node.js 24, Go, Git, Docker, 브라우저, 문서 처리 라이브러리를 포함합니다. 전체 도구 목록과 다른 시스템 스냅샷은 [시스템 스냅샷 이해하기](../sandbox-snapshots.md#understand-system-snapshots)를 참고하세요.

기존 에이전트의 스냅샷을 변경하려면 [수명 주기와 스냅샷 구성하기](#configure-lifecycle-and-snapshot)에 설명된 대로 설정 팝오버에서 **Snapshot**을 설정하세요. 자체 스냅샷을 빌드하거나 캡처하려면 [샌드박스 스냅샷](../sandbox-snapshots.md)을 참고하고, [Fleet용 사용자 지정 이미지 준비하기](#prepare-a-custom-image-for-fleet)에 나열된 구성 요소를 포함하세요.

!!! note

    스냅샷 변경은 에이전트의 새 컴퓨터에만 적용됩니다. **Shared computer** 모드의 단일 공유 컴퓨터는 수명이 다할 때까지 원래 스냅샷을 유지합니다.

## 수명 주기와 스냅샷 구성하기

에이전트의 스냅샷, 유휴 타임아웃, 중지된 컴퓨터 정리는 모두 설정 팝오버의 **Computer lifecycle** 섹션에서 설정합니다.

1. **설정 팝오버 열기**

    [Fleet](https://smith.langchain.com/agents)에서 에이전트를 열고 에이전트 편집기에서 설정 아이콘을 클릭합니다.

2. **수명 주기 필드 설정하기**

    **Computer lifecycle** 섹션으로 스크롤합니다. **Snapshot**과 **Idle timeout**을 설정하고, **Computer per thread** 모드에서는 **Stopped computer cleanup**도 설정합니다.

3. **변경 사항 저장하기**

    **Save changes**를 클릭합니다.

## Fleet용 사용자 지정 이미지 준비하기

사용자 지정 스냅샷은 기본 파일 시스템을 대체하며 기본 도구를 상속하지 않습니다. 최소 Linux 이미지에서 시작하더라도 에이전트가 사용하는 Fleet 기능의 종속성을 포함하세요.

| 기능 | 구성 요소 |
| --- | --- |
| 명령 실행 | `/bin/bash`의 Bash. Fleet은 모든 명령을 이것으로 실행하므로 없으면 명령이 실패합니다. |
| 실행 설정 및 파일 도구 | 명령은 `root` 또는 `/` 아래에 디렉터리를 만들 수 있는 사용자로 실행되어야 합니다. Python 3, `tar`, `grep`, 그리고 `mkdir`, `rm`, `ln` 같은 핵심 유틸리티. |
| [접근 프로필](#access-profiles) | `/etc/ssl/certs/ca-certificates.crt`의 시스템 CA 번들. 부팅 시 샌드박스는 프록시의 CA를 이 파일에 추가하고 일반적인 CA 번들 환경 변수가 이 파일을 가리키게 합니다. Debian, Ubuntu, Alpine, Wolfi가 이 경로를 사용합니다. RHEL 계열 이미지는 번들을 다른 위치에 보관하므로 이 경로에 번들을 제공하세요. 그렇지 않으면 샌드박스의 HTTPS 요청이 인증서 검증에 실패할 수 있습니다. |
| PowerPoint 파일(`fleet-pptx`) | Python 3 및 `python-pptx`. |
| Word 파일(`fleet-docx`) | Python 3 및 `python-docx`. |
| Excel 파일(`fleet-xlsx`) | Python 3, `openpyxl`, `defusedxml`, `lxml`. 이 스킬은 파일을 열기 전에 `openpyxl.xml.DEFUSEDXML`이 `True`여야 합니다. |
| 레거시 문서 변환(`fleet-document-converter`) | Node.js 20 이상, 그리고 플랫폼별 네이티브 패키지를 포함한 `@firecrawl/anydoc`의 `anydoc` 실행 파일. |

`python-pptx`나 `python-docx`가 없으면 스킬이 `/tmp` 아래의 가상 환경에 고정된 버전을 설치하며, 이를 위해 Python의 `venv` 모듈과 PyPI 접근이 필요합니다. `anydoc`이 없으면 변환기가 `npx`로 실행하며, 이를 위해 npm과 npm 레지스트리 접근이 필요합니다. Excel 스킬에는 대체 설치 방법이 없습니다. 패키지 레지스트리에 접근하지 않고 실행되는 이미지에는 모든 구성 요소를 미리 설치하세요.

사용 중인 릴리스의 기본 이미지에 포함된 버전을 확인하려면 `system/default:latest`에서 샌드박스를 시작하고 다음을 실행하세요.

```bash
python3 -m pip list 2>/dev/null | grep -iE '^(python-docx|python-pptx|openpyxl|defusedxml|lxml|pillow|xlsxwriter) '
anydoc --version
```

사용자 지정 스냅샷에서 시작한 샌드박스에서 같은 명령을 실행하여 Fleet에 사용할 준비가 되었는지 확인하세요. 또한 문서 라이브러리를 임포트할 수 있고 강화된 XML 파서가 활성 상태인지 확인하세요.

```bash
python3 -c "import docx, pptx, openpyxl.xml; assert openpyxl.xml.DEFUSEDXML"
```

이미지가 Ubuntu를 사용하거나 기본 이미지의 모든 개발 도구를 포함할 필요는 없습니다. 다른 배포판을 사용한다면 호환되는 패키지와 그 네이티브 종속성을 제공하세요.

`system/default:latest`는 스냅샷 참조이며 Dockerfile `FROM` 명령에 사용하는 컨테이너 이미지 URI가 아닙니다. 자체 컨테이너 이미지를 빌드한 다음 [그 이미지로 스냅샷을 만드세요](../sandbox-snapshots.md#build-a-snapshot-from-a-container-image). 기본 스냅샷이나 이름이 지정된 시스템 스냅샷을 감사하려면 배포된 `sandbox-host` 이미지를 사용하여 [셀프 호스팅 배포에서 기본 스냅샷 파일 시스템 살펴보기](../sandbox-snapshots.md#inspect-the-default-snapshot-filesystem-in-self-hosted-deployments)를 따르세요.
