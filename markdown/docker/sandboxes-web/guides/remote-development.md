<!-- 원문: https://docs.docker.com/sandboxes-web/guides/remote-development/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 클라우드 샌드박스에서 원격으로 개발하기

컴퓨터에서 VS Code나 Cursor를 사용하면서 프로젝트 파일과 개발 도구는 클라우드 샌드박스에 둡니다.

## 시작하기 전에

활성 [Docker Sandboxes 구독](../signup.md#activate-cloud-access), [Docker Sandboxes CLI](../../sandboxes-cli/install.md) 버전 0.45.0 이상, SSH 클라이언트, VS Code 또는 Cursor가 필요합니다. 공개 샘플에는 GitHub 토큰이나 모델 API 키가 필요하지 않습니다. CLI와 웹 콘솔에서 같은 Docker 계정을 사용하세요.

편집기 창은 로컬에서 실행됩니다. 프로젝트 파일, 터미널 명령, 편집기의 원격 서버는 샌드박스 내부에서 실행됩니다. 파일은 컴퓨터와 동기화되지 않습니다. 종량제 크기를 선택하면 편집기 연결이 끊겨 있어도 샌드박스가 실행되는 동안 컴퓨팅 요금이 계속 발생합니다.

## 원격 프로젝트 생성하기

1. [웹 콘솔](https://sandboxes.docker.com/)을 열고 **+ New sandbox**를 선택합니다.
2. **shell**을 선택하고, 저장된 자격 증명과 MCP 도구의 선택을 해제하고, 편집기가 원격 서버와 의존성을 다운로드할 수 있도록 **Open**을 선택합니다. Open은 제한 없는 아웃바운드 네트워크 액세스를 허용하므로 여기서는 공개 샘플에만, 저장된 자격 증명 없이 사용하세요.
3. 컴퓨팅 가격과 타이머를 검토합니다. 파일을 유지하려면 **When the time is up**에서 **Stop**을 선택한 다음 **Run**을 선택합니다.
4. 샌드박스의 브라우저 터미널에서 샘플을 클론합니다.

    ```console
    $ git clone https://github.com/docker/welcome-to-docker.git project
    ```

`/home/agent/workspace/project`에 샘플 소스와 Dockerfile이 있어야 합니다. 로컬 작업 공간은 클라우드 샌드박스에 마운트되지 않습니다.

## SSH 구성 및 테스트하기

컴퓨터의 터미널에서 다음을 실행합니다.

```console
$ sbx login
$ sbx --cloud setup ssh
$ sbx --cloud ls
```

목록에서 `sbx_` 접두사가 붙은 샌드박스 ID를 복사한 다음 연결을 테스트합니다.

```console
$ ssh <SANDBOX_ID>@sbx_cloud
$ ls /home/agent/workspace/project
$ exit
```

샌드박스 내부의 셸과 프로젝트 파일이 표시되어야 합니다. `exit`를 입력하면 컴퓨터로 돌아옵니다. SSH에는 샌드박스의 표시 이름이 아니라 ID를 사용하세요. 프록시 문제 해결은 [SSH로 연결하기](../../sandboxes-cli/cloud/usage.md#connect-with-ssh)를 참고하세요.

## 편집기 연결하기

사용하는 편집기에 맞는 안내를 선택하세요.

- VS Code에서는 [Remote - SSH 확장](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-ssh)을 설치합니다. Command Palette를 열고 **Remote-SSH: Connect to Host**를 실행합니다.
- Cursor에서는 Remote - SSH 지원을 설치합니다. Command Palette를 열고 **Remote-SSH: Connect to Host**를 실행합니다.

테스트한 ID를 사용하여 `<SANDBOX_ID>@sbx_cloud`를 입력합니다. 원격 창에서 `/home/agent/workspace/project`를 엽니다. 처음 연결하면 샌드박스 내부에 편집기의 서버가 설치됩니다. 편집기에 원격 연결과 SSH로 나열했던 것과 같은 프로젝트 파일이 표시되어야 합니다.

로컬 샌드박스 통합은 별도의 [VS Code](../../sandboxes-cli/integrations/vscode.md) 페이지와 [Cursor](../../sandboxes-cli/integrations/cursor.md) 페이지를 참고하세요.

## 원격으로 편집 및 미리 보기

원격 편집기에서 애플리케이션 소스의 눈에 보이는 제목을 찾아 텍스트를 변경하고 파일을 저장합니다. 편집기의 원격 터미널에서 빌드하고 실행합니다.

```console
$ cd /home/agent/workspace/project
$ docker build -t welcome-to-docker .
$ docker run -d --name welcome-to-docker -p 3000:3000 welcome-to-docker
```

콘솔에서 **Connect**를 선택하고 **Connect via a Port**에 `3000`을 입력한 다음 **Open Port**를 선택합니다. 생성된 HTTPS URL을 열면 변경한 제목이 표시되어야 합니다. 이 URL은 공개되며 Docker 계정 인증으로 보호되지 않습니다. 민감하지 않은 데이터를 사용하고, 비공개 콘텐츠에는 애플리케이션 인증을 사용하세요. 미리 보기를 확인한 후 **Connect**에서 포트를 닫고 URL을 새로 고쳐 애플리케이션에 더 이상 접근할 수 없는지 확인하세요.

## 다시 연결하고 작업 보관하기

원격 편집기 창을 닫은 다음 같은 호스트 항목을 사용하여 다시 연결하고 같은 디렉터리를 엽니다. 저장한 변경 사항이 남아 있어야 합니다. 연결을 끊어도 샌드박스는 일시 중지되지 않습니다. 타이머로 인해 중지되었다면 다시 연결하기 전에 콘솔에서 재개하세요. 새 타이머를 확인하고 필요하면 워크로드를 재시작하세요.

컴퓨터의 터미널에서 프로젝트를 외부로 복사합니다.

```console
$ sbx --cloud cp <SANDBOX_ID>:/home/agent/workspace/project ./cloud-project
```

복사한 소스를 살펴보고 편집 내용이 있는지 확인합니다. 또는 직접 관리하는 저장소에 커밋하고 푸시합니다. 이 워크플로를 사용하려면 샌드박스를 시작하기 전에 필요한 저장소 권한이 있는 [GitHub 자격 증명](../secrets.md#github-credential)을 구성하세요.

## 정리하기

**Sandboxes**에서 샌드박스를 일시 중지하고 일시 중지 상태를 확인하여 컴퓨팅 요금을 중지하고 파일을 유지합니다. 재개된 샌드박스에는 원래 기간으로 새 타이머가 적용됩니다. 저장된 사본을 확인한 후 샌드박스가 더 이상 필요하지 않으면 삭제하세요. 삭제하면 원격 파일과 편집기 서버가 제거됩니다. [수명 주기 작업](../sandboxes.md#manage-the-lifecycle)을 참고하세요.
