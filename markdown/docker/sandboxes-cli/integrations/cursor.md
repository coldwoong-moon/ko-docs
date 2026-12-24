<!-- 원문: https://docs.docker.com/sandboxes-cli/integrations/cursor/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Cursor를 샌드박스에 연결하기

**제공 상태:** 정식 출시<br>
**요구 사항:** Docker Sandboxes 0.37.0 이상

이 연결 안내에서는 로컬 샌드박스를 사용합니다. 클라우드 SSH 설정은 [SSH로 연결하기](../cloud/usage.md#connect-with-ssh)를 참고하세요.

Cursor는 VS Code를 기반으로 하므로 같은 방식으로 Remote - SSH를 사용하여 샌드박스에 연결합니다. 편집기는 호스트에 유지되고 파일, 터미널, 확장은 격리된 샌드박스에서 실행됩니다.

!!! note "Note"

    이 페이지에서는 Cursor 편집기를 SSH로 샌드박스에 연결하는 방법을 설명합니다. 대신 샌드박스 내부에서 Cursor 에이전트 CLI를 실행하려면 [Cursor 에이전트](../agents/cursor.md)를 참고하세요.

## 사전 요구 사항

- 샌드박스에서 실행하려는 코딩 에이전트의 [모델 액세스](index.md#set-up-model-access).
- SSH 액세스 설정. [편집기 및 앱 통합](index.md#enable-ssh-access)을 참고하세요.
- 설치된 Cursor의 Remote - SSH 지원.

## 연결하기

터미널에서 샌드박스에 연결할 수 있는지 확인합니다.

```console
$ ssh demo.sbx
```

1. Command Palette를 열고 **Remote-SSH: Connect to Host**를 실행합니다.
2. 샌드박스 호스트를 `<name>.sbx`로 직접 입력합니다.
3. Cursor가 샌드박스에 연결된 새 창을 엽니다. 원격 폴더 선택기를 사용하여 [마운트된 작업 공간을 선택](index.md#select-the-workspace-folder)합니다.

## 참고

- 처음 연결할 때는 샌드박스 내부에 편집기 서버를 설치하므로 시간이 조금 걸릴 수 있습니다. 이후 연결은 더 빠릅니다.

## 관련 문서

- [편집기 및 앱 통합](index.md): SSH 액세스의 작동 방식과 설정 방법
- [Cursor 에이전트](../agents/cursor.md): 샌드박스 내부에서 Cursor CLI 실행하기
