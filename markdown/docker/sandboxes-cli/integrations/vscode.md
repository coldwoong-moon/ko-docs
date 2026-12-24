<!-- 원문: https://docs.docker.com/sandboxes-cli/integrations/vscode/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# VS Code를 샌드박스에 연결하기

**제공 상태:** 정식 출시<br>
**요구 사항:** Docker Sandboxes 0.37.0 이상

이 연결 안내에서는 로컬 샌드박스를 사용합니다. 클라우드 SSH 설정은 [SSH로 연결하기](../cloud/usage.md#connect-with-ssh)를 참고하세요.

Remote - SSH 확장을 사용하여 샌드박스 내부에서 실행되는 VS Code 창을 엽니다. 편집기는 호스트에 유지되고 파일, 터미널, 확장은 격리된 샌드박스에서 실행됩니다.

## 사전 요구 사항

- 샌드박스에서 실행하려는 코딩 에이전트의 [모델 액세스](index.md#set-up-model-access).
- SSH 액세스 설정. [편집기 및 앱 통합](index.md#enable-ssh-access)을 참고하세요.
- VS Code에 설치된 [Remote - SSH](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-ssh) 확장(`ms-vscode-remote.remote-ssh`).

## 연결하기

터미널에서 샌드박스에 연결할 수 있는지 확인합니다.

```console
$ ssh demo.sbx
```

VS Code에서 Command Palette를 열고 **Remote-SSH: Connect to Host...**를 실행합니다. `demo.sbx` 같은 샌드박스 호스트 이름을 직접 입력합니다. VS Code가 연결되면 원격 폴더 선택기를 사용하여 [마운트된 작업 공간을 선택](index.md#select-the-workspace-folder)합니다.

더 많은 연결 옵션은 VS Code의 [원격 호스트에 연결하기](https://code.visualstudio.com/docs/remote/ssh#_connect-to-a-remote-host) 안내를 참고하세요.

## 참고

- 처음 연결할 때는 샌드박스 내부에 VS Code 서버를 설치하므로 시간이 조금 걸릴 수 있습니다. 이후 연결은 더 빠릅니다.

### macOS의 재연결 반복

영향을 받는 VS Code 버전은 macOS에서 무한 재연결 루프에 빠질 수 있습니다. 이런 경우 VS Code 사용자 설정에서 `remote.SSH.useLocalServer`를 `false`로 설정하세요.

```json
{
  "remote.SSH.useLocalServer": false
}
```

자세한 내용은 [microsoft/vscode-remote-release#11672](https://github.com/microsoft/vscode-remote-release/issues/11672)를 참고하세요.

### SSH 호스트 키 검증 실패

VS Code에서 SSH 호스트를 추가한 후 SSH 구성에 중복되거나 형식이 잘못된 관리형 블록이 남을 수 있습니다. VS Code 연결에서 `KnownHostsCommand` 오류나 `Host key verification failed`가 보고되면, `# >>> docker sandboxes (managed) >>>`와 `# <<< docker sandboxes (managed) <<<` 사이의 모든 SSH 구성 블록을 두 구분 주석까지 포함하여 제거하세요.

그런 다음 관리형 블록을 다시 생성합니다.

```console
$ sbx setup ssh
```

VS Code에서 샌드박스에 다시 연결합니다.

## 관련 문서

- [편집기 및 앱 통합](index.md): SSH 액세스의 작동 방식과 설정 방법
