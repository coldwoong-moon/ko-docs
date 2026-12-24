<!-- 원문: https://docs.docker.com/sandboxes-cli/integrations/chatgpt/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# ChatGPT를 샌드박스에 연결하기

**제공 상태:** 정식 출시<br>
**요구 사항:** Docker Sandboxes 0.37.0 이상

이 연결 안내에서는 로컬 샌드박스를 사용합니다. 클라우드 SSH 설정은 [SSH로 연결하기](../cloud/usage.md#connect-with-ssh)를 참고하세요.

ChatGPT 데스크톱 앱을 SSH로 샌드박스에 연결하면 Codex가 호스트 대신 격리된 환경 내부에서 작업합니다.

!!! note "Note"

    이 페이지에서는 SSH로 샌드박스에 연결된 ChatGPT 데스크톱 앱에서 Codex를 실행하는 방법을 설명합니다. 샌드박스 내부에서 Codex CLI를 직접 실행하려면 [Codex](../agents/codex.md)를 참고하세요.

## 사전 요구 사항

- Docker Sandboxes에 구성된 Codex 자격 증명. [Codex 인증](../agents/codex.md#authentication)을 참고하세요.
- SSH 액세스 설정. [편집기 및 앱 통합](index.md#enable-ssh-access)을 참고하세요.
- 설치된 ChatGPT 데스크톱 앱.

ChatGPT의 원격 서버를 사용하려면 샌드박스에 `codex` 명령이 있어야 합니다. 다음 절에서 사용하는 Codex 샌드박스 템플릿에는 이 명령이 포함되어 있습니다.

## 연결하기

처음 연결할 때 생성되는 전용 샌드박스는 [데스크톱 앱 연결 설정하기](index.md#set-up-desktop-app-connections)를 참고하세요. 다음 단계에서는 호스트 작업 공간이 마운트된 샌드박스에 연결합니다.

아직 없다면 현재 디렉터리에 대해 이름이 지정된 Codex 샌드박스를 생성합니다.

```console
$ sbx create --name demo codex .
```

터미널에서 샌드박스에 연결할 수 있는지 확인합니다.

```console
$ ssh demo.sbx
```

ChatGPT 데스크톱 앱에서 **Settings > Connections**를 열고 SSH 연결을 수동으로 추가합니다. `demo.sbx` 같은 샌드박스 호스트 이름을 호스트로 입력한 다음, 원격 폴더 선택기를 사용하여 [마운트된 작업 공간](index.md#select-the-workspace-folder)을 원격 프로젝트로 선택합니다.

더 많은 연결 옵션은 OpenAI의 [SSH 호스트에 연결하기](https://learn.chatgpt.com/docs/remote-connections#connect-to-an-ssh-host) 안내를 참고하세요.

## 전체 액세스에서도 승인을 요청하는 경우

ChatGPT는 Docker 샌드박스와 별도로 Codex 권한을 제어합니다. Codex 승인 프롬프트 없이 명령을 실행하려면 원격 채팅의 권한 메뉴에서 **Full access**를 선택하세요. **Settings > General**에서 **Full access**를 활성화하면 권한 메뉴에 모드가 추가되기만 합니다. 기존 채팅은 변경되지 않습니다.

**Full access**가 표시되는데도 채팅에서 계속 승인을 요청하면 ChatGPT 데스크톱 앱을 업데이트한 다음 활성 작업을 중지하고 다시 시작하세요. 다시 연결한 후 승인 프롬프트가 다시 나타나면 [Codex 원격 권한 동기화 문제](https://github.com/openai/codex/issues/29054)일 수 있습니다.

## 관련 문서

- [편집기 및 앱 통합](index.md): SSH 액세스의 작동 방식과 설정 방법
- [Codex](../agents/codex.md): 샌드박스 내부에서 Codex CLI 실행하기
