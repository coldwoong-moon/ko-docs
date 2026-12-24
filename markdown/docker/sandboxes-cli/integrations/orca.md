<!-- 원문: https://docs.docker.com/sandboxes-cli/integrations/orca/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Orca를 샌드박스에 연결하기

**제공 상태:** 정식 출시<br>
**요구 사항:** Docker Sandboxes 0.37.0 이상

이 연결 안내에서는 로컬 샌드박스를 사용합니다. 클라우드 SSH 설정은 [SSH로 연결하기](../cloud/usage.md#connect-with-ssh)를 참고하세요.

Orca는 여러 코딩 에이전트를 각각의 git 워크트리에서 병렬로 실행합니다. Orca에는 전용 Docker Sandboxes 통합이 없습니다. 샌드박스를 일반 SSH 호스트로 취급하여 내부에 작은 릴레이를 설치하고, 에이전트, 터미널, git을 그 안에서 실행합니다. 편집기와 diff 보기는 호스트에 유지됩니다.

## 사전 요구 사항

- 샌드박스에서 실행하려는 코딩 에이전트의 [모델 액세스](index.md#set-up-model-access).
- SSH 액세스 설정. [편집기 및 앱 통합](index.md#enable-ssh-access)을 참고하세요.
- 설치된 Orca.

Orca의 원격 터미널에는 `node-pty`가 필요하며, 이 패키지는 macOS와 Windows용 사전 빌드 바이너리만 제공합니다. Linux 샌드박스에서는 소스에서 컴파일되며 이 빌드에는 C++ 컴파일러가 필요합니다. Docker가 제공하는 템플릿에는 컴파일러가 포함되어 있으므로 템플릿으로 생성한 샌드박스는 바로 연결할 수 있습니다.

컴파일러가 없는 사용자 지정 [기본 이미지](../../sandboxes/kits/author/base-images.md)로 빌드한 샌드박스도 연결되며 파일, git, 편집기는 모두 작동하지만 원격 터미널은 시작되지 않습니다. 이미지에 도구 체인을 추가하거나, 그렇게 할 수 있을 때까지 실행 중인 샌드박스에 설치하세요.

```console
$ sbx exec <sandbox> -- sudo apt-get update
$ sbx exec <sandbox> -- sudo DEBIAN_FRONTEND=noninteractive apt-get install -y build-essential
```

## 연결하기

터미널에서 샌드박스에 연결할 수 있는지 확인합니다.

```console
$ ssh demo.sbx
```

1. Orca에서 **Settings → SSH**를 열고 **Add Target**을 선택합니다.
2. 호스트로 `demo.sbx` 같은 샌드박스 호스트 이름을, 사용자 이름으로 `_default_user_`를 입력합니다. 기본 포트를 유지하고 ID 파일은 비워 둡니다.
3. **Test**를 선택하여 연결을 확인한 다음 **Save**를 선택합니다.
4. 워크트리를 생성하고 **Run on**에서 샌드박스를 선택합니다.

처음 연결할 때는 샌드박스 내부에 Orca의 릴레이를 설치하므로 시간이 조금 걸릴 수 있습니다. 이후 연결은 더 빠릅니다.

`_default_user_`는 `sbx setup ssh`가 작성하는 관리형 SSH 구성에서 예약된 사용자 이름입니다. 데몬에 샌드박스 이미지의 기본 사용자로 실행하도록 지시합니다. 다른 사용자 이름은 글자 그대로 샌드박스 내부 사용자로 취급됩니다.

## 에이전트 실행하기

Orca는 워크트리에 대해 선택한 에이전트를 실행하며, 샌드박스가 에이전트를 대신 시작해 주지는 않습니다. Orca는 새로 실행할 때 Claude Code의 `--dangerously-skip-permissions` 같은 각 에이전트의 권한 우회 플래그를 미리 채웁니다. `sbx run`도 같은 에이전트를 이 방식으로 시작합니다.

Orca는 연결한 호스트에 설치된 에이전트만 제공하므로 구동하려는 에이전트로 샌드박스를 생성하세요.

```console
$ sbx create --name demo claude .
```

자격 증명은 호스트에 유지됩니다. [자격 증명](../configuration/credentials/index.md)으로 저장하면 에이전트가 요청할 때 샌드박스 프록시가 이를 주입하므로, 값이 샌드박스에 들어가지 않고도 에이전트가 인증됩니다.

## 관련 문서

- [편집기 및 앱 통합](index.md): SSH 액세스의 작동 방식과 설정 방법
