<!-- 원문: https://docs.docker.com/sandboxes-cli/integrations/t3-code/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# T3 Code를 샌드박스에 연결하기

**제공 상태:** 정식 출시<br>
**요구 사항:** Docker Sandboxes 0.37.0 이상

이 연결 안내에서는 로컬 샌드박스를 사용합니다. 클라우드 SSH 설정은 [SSH로 연결하기](../cloud/usage.md#connect-with-ssh)를 참고하세요.

T3 Code의 SSH 통합을 사용하면 데스크톱 앱에서 샌드박스 내부의 코딩 에이전트를 구동할 수 있습니다. T3 Code에는 전용 Docker Sandboxes 통합이 없습니다. 샌드박스를 일반 SSH 호스트로 취급하여 연결하고, 내부에서 앱으로 다시 터널링되는 T3 서버를 시작합니다.

## 사전 요구 사항

- 샌드박스에서 실행하려는 코딩 에이전트의 [모델 액세스](index.md#set-up-model-access).
- SSH 액세스 설정. [편집기 및 앱 통합](index.md#enable-ssh-access)을 참고하세요.
- 설치된 T3 Code.

## 샌드박스 준비하기

샌드박스를 생성할 때 [`t3code` 믹스인](https://github.com/docker/sbx-kits-contrib/tree/v3/t3code)을 추가하여 T3 Code에 맞게 준비합니다.

```console
$ sbx run claude --kit docker.io/sbx/t3code:latest --name demo
```

## 연결하기

터미널에서 샌드박스에 연결할 수 있는지 확인합니다.

```console
$ ssh demo.sbx
```

T3 Code에서 SSH 환경을 추가하고 `demo.sbx` 같은 샌드박스 호스트 이름을 호스트로 입력합니다. `t3code` 믹스인이 샌드박스 내부의 서버를 제공합니다.

그런 다음 새 프로젝트를 추가하고, 목록에서 SSH 환경을 선택하고, 샌드박스 내부의 프로젝트 디렉터리로 [마운트된 작업 공간을 선택](index.md#select-the-workspace-folder)합니다.

## `turn/setPermissionMode failed` 문제 해결하기

조직에서 정책 파일로 Claude Code를 관리하는 경우 로컬 T3 Code 스레드가 `turn/setPermissionMode failed`와 함께 시작에 실패할 수 있습니다. T3 Code의 기본 런타임 모드는 Full access이며, 이는 Claude Agent SDK의 `bypassPermissions` 모드에 해당합니다. 해당 모드를 비활성화하는 관리형 정책은 요청을 거부합니다.

macOS에서 이 문제에 해당하는지 확인합니다.

```console
$ cat "/Library/Application Support/ClaudeCode/managed-settings.json"
```

`permissions.disableBypassPermissionsMode`가 `disable`로 설정되어 있으면 T3 Code를 Supervised, Auto-accept edits, Auto 같은 다른 런타임 모드로 전환한 다음 새 스레드를 시작하세요. 권한 모드는 스레드가 시작될 때 한 번 정해지므로 이미 실패한 스레드에서 모드를 전환해도 복구되지 않습니다.

이 제한은 샌드박스가 아니라 Claude Code를 실행하는 호스트에 적용됩니다. 샌드박스에 연결된 스레드는 호스트의 관리형 정책을 적용받지 않으므로 Full access가 정상적으로 작동합니다.

## 관련 문서

- [편집기 및 앱 통합](index.md): SSH 액세스의 작동 방식과 설정 방법
