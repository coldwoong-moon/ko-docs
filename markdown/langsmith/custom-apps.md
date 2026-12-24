<!-- 원문: https://docs.langchain.com/langsmith/custom-apps | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Custom Apps

브라우저에서 Engine에 요청하거나 LangSmith CLI를 사용해 로컬에서, LangSmith 안에서 실행되고 LangSmith API를 호출하는 사용자 지정 UI를 만듭니다.

!!! note

    사용자 지정 앱은 [**Plus** 및 **Enterprise** 플랜](https://www.langchain.com/pricing)에서 사용할 수 있습니다.

사용자 지정 앱은 LangSmith 안에서 실행되고 [LangSmith API](smith-api-ref.md)를 호출하는, 직접 만드는 UI입니다. 목적에 맞게 만든 주석 화면, 실험 비교 보기, 자신의 트레이스로 범위를 한정한 대시보드처럼 내장 UI가 다루지 않는 워크플로에 사용하세요.

배포된 앱은 `custom-apps:read` 권한이 있는 워크스페이스의 모든 사람에게 사이드바의 **Custom Apps** 아래에 나타납니다. 별도의 서비스를 호스팅하거나 별도의 로그인을 관리하지 않아도 됩니다.

앱은 자체 네트워크 접근이 없는 샌드박스에서 실행됩니다. 호스트는 보는 사람의 자격 증명으로 앱의 LangSmith API 요청을 전달하므로 각 사람은 자신의 [권한](https://docs.langchain.com/langsmith/organization-workspace-operations)이 허용하는 데이터만 볼 수 있습니다. 호스트는 그 밖의 것은 전달하지 않으며 API 키, 구성원, 사용자, 아이덴티티, 역할, 권한, SCIM, 서비스 계정의 엔드포인트를 차단합니다.

<a id="configure-self-hosted-chat"></a>

<a id="configure-self-hosted-ask-engine"></a>

## 셀프 호스팅 LangSmith에서 Engine 채팅 설정하기

!!! warning

    셀프 호스팅 배포에서 Engine으로 앱을 만들고 편집하려면 [샌드박스 서비스 URL](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes#optional-enable-service-urls)이 필요합니다. Sandboxes를 활성화하는 것만으로는 충분하지 않습니다.

!!! note

    Engine으로 앱을 만들고 편집하려면 v0.17에서는 Helm 차트 버전 0.17.3 이상, v0.18 프리뷰에서는 0.18.0-rc.13 이상을 사용하세요.

## 앱 만들기

브라우저에서 [Engine에 요청](#build-with-chat)하거나, [CLI를 사용해 로컬에서](#build-locally-with-the-cli) 자신의 코딩 에이전트로 앱을 만듭니다. 두 방법 모두 같은 앱을 만들고 같은 소스를 저장하므로, 한쪽에서 만든 것을 다른 쪽에서 [편집](#edit-an-app)할 수 있습니다.

<a id="build-with-chat"></a>

<a id="build-with-ask-engine"></a>

### Engine으로 만들기

브라우저에서 만들려면 두 가지 요구 사항이 있습니다.

- **샌드박스**: 각 세션은 [샌드박스](https://docs.langchain.com/langsmith/sandboxes)에서 실행됩니다. 셀프 호스팅 배포에서는 먼저 [셀프 호스팅 채팅 설정](#configure-self-hosted-chat)을 완료하세요.
- **권한**: `custom-apps:create`, `custom-apps:update`, `custom-apps:delete`, `custom-apps:download` 권한과 [샌드박스 권한](#permissions).

둘 다 없으면 **App** 동작이 대신 CLI 안내를 엽니다. Engine이 메시지를 보내려면 사용할 수 있는 모델도 필요합니다. 조직에서 활성화된 경우 LangChain이 제공하는 추론을 사용하거나, [설정된 모델 제공자](https://docs.langchain.com/langsmith/ask-engine#get-started)를 사용하세요.

Engine에 요청해 앱을 만들려면 다음과 같이 합니다.

1. **새 앱 시작하기**

    **Custom Apps**로 이동해 **App**을 선택하면 Engine과의 채팅이 시작됩니다. 워크스페이스에 아직 앱이 없으면 채팅이 자동으로 열립니다.

2. **만들고 싶은 것 설명하기**

    작성란에 앱이 해야 할 일을 입력하고, 작성란의 모델 메뉴에서 만들 때 사용할 모델을 선택합니다. 작성란은 뒤에서 샌드박스가 아직 시작되는 중에도 프롬프트를 받습니다. Engine이 파일을 쓰기 시작하면 LangSmith가 초안을 저장하고 대화 옆에 **Preview** 탭과 **Code** 탭을 엽니다.

3. **Engine이 만든 것 검토하기**

    **Preview** 탭은 변경 사항의 실시간 빌드를 렌더링합니다. **Code** 탭에는 파일 트리, 소스, 세션의 변경 사항이 있습니다. 헤더의 배지는 변경된 파일 수를 셉니다.

4. **앱 배포하기**

    **Deploy**를 선택합니다. 첫 배포에서는 이름을 묻고 앱을 빌드해 워크스페이스에 게시합니다.

    첫 배포 전에 페이지를 떠나면 LangSmith가 앱을 버립니다. Engine이 편집을 시작한 뒤에는 LangSmith가 버리기 전에 확인을 요청합니다.

### CLI로 로컬에서 만들기

로컬에서 만들 때는 [LangSmith CLI](langsmith-cli.md)를 사용합니다. CLI는 시작 템플릿의 뼈대를 만들고, 컴퓨터의 실제 샌드박스에서 실행하고, 준비되면 업로드합니다. 로컬에서 앱을 만들려면 다음과 같이 합니다.

1. **CLI 설치하기**

    ```bash
    curl -fsSL https://cli.langsmith.com/install.sh | sh
    ```

    Windows, Homebrew 및 기타 옵션은 [설치](langsmith-cli.md#install)를 참고하세요.

2. **인증하기**

    ```bash
    langsmith auth login
    ```

    대신 API 키를 사용하려면 `LANGSMITH_API_KEY`를 설정하고, 셀프 호스팅 인스턴스라면 `LANGSMITH_ENDPOINT`도 설정하세요. 프로필과 기타 옵션은 [인증](langsmith-cli.md#authenticate)을 참고하세요.

3. **앱 뼈대 만들기**

    ```bash
    langsmith apps init --name my-annotation-view --template annotation-queue
    ```

    `init`은 앱 이름을 딴 디렉터리를 만들고, `npm`이 `PATH`에 있으면 의존성을 설치합니다. 코딩 에이전트가 첫 시도에 동작하는 앱을 만드는 데 필요한 규칙과 API 정보를 제공하는 `AGENTS.md`도 작성합니다. 빈 단일 파일 시작 템플릿을 원하면 `--template`을 생략하세요.

4. **로컬에서 반복 개발하기**

    ```bash
    cd my-annotation-view
    langsmith apps dev
    ```

    앱은 LangSmith 안에서와 같은 종류의 샌드박스에서 실행되며, API 호출은 자신의 자격 증명으로 프록시됩니다. 실패한 호출과 처리되지 않은 오류가 터미널로 스트리밍되므로 대부분의 디버깅에는 브라우저 개발자 도구가 필요하지 않습니다. 성공한 모든 호출과 콘솔 출력 전체를 보려면 `--verbose`를, 앱의 출력을 끄려면 `--quiet`를 추가하세요.

5. **실제로 게시하기**

    ```bash
    langsmith apps push
    ```

    첫 푸시는 앱을 만들고 그 ID를 `.langsmith/app.json`에 기록해 디렉터리를 앱에 연결합니다. 이후 푸시는 같은 앱을 업데이트합니다. 팀원이 같은 앱에 푸시하도록 그 파일을 커밋하세요.

#### 시작 템플릿

`langsmith apps init --template`에 다음 중 하나를 전달합니다.

| 템플릿 | 만들어지는 뼈대 |
|----------|-------------------|
| `annotation-queue` | 대기열 검토 UI: 실행 및 스레드 항목, 타입별 뷰어, 피드백 루브릭. |
| `annotation-queue-grid` | 같은 검토 워크플로를 편집 가능한 스프레드시트로 만든 것. |
| `experiment-comparison` | 평가 실험을 기준과 나란히 비교하는 화면. |
| `coding-agent-dashboard` | 코딩 에이전트 실행에 대한 차트: 시간에 따른 사용량, 비용, 오류, 활동. |

## 앱 편집하기

브라우저에서 Engine에 요청해 앱을 편집하거나, 소스를 가져와 로컬에서 편집합니다.

<a id="edit-with-chat"></a>

<a id="edit-with-ask-engine"></a>

### Engine으로 편집하기

**Custom Apps**에서 앱을 열고 **Edit**을 선택합니다. 편집 작업 공간의 왼쪽에는 Engine과의 대화가, 오른쪽에는 같은 **Preview** 탭과 **Code** 탭이 표시됩니다.

Engine에 변경을 요청하거나 **Code**에서 파일을 직접 편집하고 `Cmd+S`(Windows와 Linux에서는 `Ctrl+S`)로 저장합니다. 어느 쪽이든 미리보기가 다시 빌드되고 헤더의 배지에 변경된 파일 수가 업데이트됩니다.

다음 두 동작으로 세션을 끝냅니다.

- **Deploy**: 앱을 빌드하고 워크스페이스의 새 버전으로 게시합니다.
- **Cancel**: 배포하지 않고 나갑니다. 배포하지 않은 변경 사항은 편집 샌드박스에 남습니다.

편집은 일정 시간 활동이 없으면 중지되는 샌드박스에서 실행됩니다. 앱을 다시 열면 배포하지 않은 변경 사항이 그대로인 상태로 샌드박스가 깨어납니다. 샌드박스가 삭제되었다면 **Recreate from saved source**를 선택해 마지막으로 배포한 소스에서 세션을 다시 만드세요. 배포하지 않은 변경 사항은 사라집니다.

앱의 이름을 바꾸거나, ID를 복사하거나, 공유 대상을 바꾸려면 앱 목록의 행 메뉴에서 **Edit**을 선택합니다.

### CLI로 로컬에서 편집하기

브라우저에서 배포하면 앱의 소스가 저장되며, `langsmith apps push`도 마찬가지입니다. 앱을 로컬에서 편집하려면 내려받으세요.

```bash
langsmith apps pull my-app
npm install --prefix my-app
```

자신의 코딩 에이전트로 소스를 편집한 다음 `langsmith apps push`를 실행해 게시합니다.

뼈대로 만들어진 `AGENTS.md`는 에이전트에게 앱 루트의 `context.md`를 앱의 기억으로 유지하도록 요청합니다. 앱이 하는 일, 중요한 파일, 그 뒤에 있는 결정을 담습니다. 루트에 있는 모든 파일은 소스와 함께 이동하므로, 앱을 가져온 팀원은 처음부터가 아니라 여러분이 알게 된 것에서 시작합니다.

## 조직과 앱 공유하기

사용자 지정 앱은 만들어진 워크스페이스에 속합니다. 조직과 공유하려면 앱 목록에서 행 메뉴를 열고 **Edit**을 선택한 다음 **Share with organization**을 선택합니다. 그러면 조직의 모든 워크스페이스가 앱을 보고, 업데이트하고, 삭제할 수 있습니다.

공유된 앱을 다시 단일 워크스페이스로 옮기려면 그 워크스페이스에서 **Pull into this workspace**를 선택합니다. 워크스페이스에 이미 같은 이름의 앱이 있으면 LangSmith가 이름을 바꾸라고 요청합니다.

CLI가 이름으로 앱을 찾을 때는 같은 이름의 조직 앱보다 워크스페이스 앱이 우선합니다.

## CLI 레퍼런스

| 명령 | 하는 일 |
|---------|-------------|
| `langsmith apps init --name NAME [--template TEMPLATE]` | 앱 이름을 딴 새 디렉터리에 시작 앱의 뼈대를 만들고 의존성을 설치합니다. |
| `langsmith apps dev` | 현재 디렉터리의 앱을 로컬의 실제 샌드박스에서 실행합니다. |
| `langsmith apps push` | 현재 디렉터리를 사용자 지정 앱으로 업로드하며, 첫 푸시에서 앱을 만듭니다. 현재 파일을 그대로 업로드하려면 `--no-build`를 전달합니다. |
| `langsmith apps pull APP_ID_OR_NAME` | 앱의 소스를 새 디렉터리로 다운로드합니다. |
| `langsmith apps list` | 사용자 지정 앱을 나열합니다. |
| `langsmith apps delete APP_ID_OR_NAME` | ID나 이름으로 앱을 삭제합니다. 확인을 건너뛰려면 `--yes`를 전달합니다. |

`dev`와 `push`는 현재 디렉터리에서 동작하므로 먼저 앱의 디렉터리로 이동하세요.

## 권한

`custom-apps:*` 권한은 사용자 지정 앱에 대한 접근을 제어합니다. 전체 표는 [사용자 지정 앱](https://docs.langchain.com/langsmith/organization-workspace-operations#custom-apps)을 참고하세요.

각 세션이 샌드박스에서 실행되므로 브라우저에서 편집하려면 `sandboxes:create`, `sandboxes:read`, `sandboxes:update`, `sandboxes:delete`, `sandboxes:exec` 권한도 필요합니다. **Edit** 동작은 `custom-apps:update`, `custom-apps:download`, 샌드박스 권한이 있는 사용자에게만 나타납니다.
