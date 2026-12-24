<!-- 원문: https://docs.docker.com/sandboxes-web/guides/share-app/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 클라우드 샌드박스에서 애플리케이션 공유하기

컴퓨터에 프로젝트를 설정하지 않고 클라우드 샌드박스에서 Welcome to Docker 애플리케이션을 실행하고 미리 보기를 공유합니다.

## 시작하기 전에

브라우저와 활성 [Docker Sandboxes 구독](../signup.md#activate-cloud-access)이 필요합니다. 이 공개 샘플에는 GitHub 토큰, 모델 API 키, MCP 도구가 필요하지 않습니다. 미리 보기 URL은 공개되며 Docker 계정 인증으로 보호되지 않으므로 민감하지 않은 데이터를 사용하세요. 비공개 콘텐츠나 데이터를 변경하는 작업을 공유하기 전에 애플리케이션에 인증을 추가하세요.

종량제 크기를 선택하면 연결을 끊은 동안을 포함하여 샌드박스가 실행되는 동안 컴퓨팅 요금이 계속 발생합니다. 시작하기 전에 컴퓨팅 가격과 타이머를 검토하세요. 파일을 유지하려면 타임아웃 작업으로 **Stop**을 선택하세요. **Delete**는 파일을 제거합니다. 중지된 애플리케이션은 방문자에게 서비스를 제공할 수 없습니다. [샌드박스 수명 주기](../sandboxes.md#manage-the-lifecycle)를 참고하세요.

## 셸 시작하기

1. [웹 콘솔](https://sandboxes.docker.com/)을 열고 **+ New sandbox**를 선택합니다.
2. **shell** 키트를 선택합니다. 저장된 자격 증명과 MCP 도구는 선택을 해제합니다.
3. GitHub, Docker Hub, npm 액세스를 위해 **Balanced**를 선택합니다. **Open**이 선택되어 있으면 선택을 해제합니다. Balanced와 함께 사용해도 Open의 액세스는 제한되지 않습니다.
4. 컴퓨팅 크기, **Run for** 기간, **When the time is up** 작업을 검토한 다음 **Run**을 선택합니다.

브라우저 터미널이 샌드박스 내부에서 Bash 셸을 엽니다. 로컬 파일은 마운트되지 않습니다. 계정에 추가 제한이 적용되는 경우 [네트워크 정책](../policies.md)을 참고하세요.

## 샘플 빌드 및 실행하기

샌드박스 터미널에서 공개 프로젝트를 샌드박스 파일 시스템으로 클론합니다.

```console
$ git clone https://github.com/docker/welcome-to-docker.git project
$ cd project
$ docker build -t welcome-to-docker .
$ docker run -d --name welcome-to-docker -p 3000:3000 welcome-to-docker
```

빌드가 성공적으로 완료되고 마지막 명령이 컨테이너 ID를 반환해야 합니다. 실행 중인 컨테이너를 확인합니다.

```console
$ docker ps --filter name=welcome-to-docker
```

컨테이너가 실행 중이고 샌드박스에서 포트 `3000`이 게시되어 있어야 합니다. 이 컨테이너 포트 매핑만으로는 공개 클라우드 URL이 생성되지 않습니다.

## 미리 보기 열기 및 공유하기

1. 샌드박스 세부 정보 페이지에서 **Connect**를 선택합니다.
2. **Connect via a Port**에 `3000`을 입력하고 **Open Port**를 선택합니다.
3. Docker에 로그인하지 않은 별도의 비공개 브라우저 세션에서 생성된 HTTPS URL을 엽니다. Welcome to Docker 애플리케이션이 표시되어야 합니다.
4. 페이지를 확인하고 비공개 데이터가 없음을 확인한 후에만 URL을 공유하세요. URL을 아는 사람은 누구나 노출된 애플리케이션에 액세스할 수 있습니다.

서비스는 샌드박스 내부에서 실행됩니다. 브라우저를 닫아도 직접 중지하거나 타이머 작업이 적용될 때까지 계속 실행됩니다.

## 액세스 철회 및 작업 저장하기

**Connect**에서 포트 `3000` 옆의 닫기 작업을 사용합니다. 별도의 브라우저 세션에서 URL을 새로 고쳐 애플리케이션에 더 이상 접근할 수 없는지 확인합니다. 철회에 성공하지 못했다면 URL을 더 이상 공유하지 말고, 계속하기 전에 샌드박스를 중지하고 원인을 조사하세요.

샌드박스 터미널에서 컨테이너를 중지합니다.

```console
$ docker stop welcome-to-docker
```

프로젝트는 `/home/agent/workspace/project`에 남아 있습니다. 변경 사항을 샌드박스 외부에 보관하려면 [파일을 복사](../../sandboxes-cli/cloud/usage.md#transfer-files)하거나, 적절한 범위의 [GitHub 자격 증명](../secrets.md#github-credential)을 사용하여 직접 관리하는 저장소에 푸시하세요. 파일은 자동으로 동기화되지 않으므로 샌드박스를 삭제하기 전에 저장된 사본을 확인하세요.

## 정리하기

**Sandboxes**에서 샌드박스를 일시 중지하고 일시 중지 상태를 확인하여 파일을 유지하면서 컴퓨팅 요금을 중지합니다. 재개하면 원래 기간으로 새 타이머가 시작됩니다. 필요한 것을 모두 저장한 후 샌드박스를 삭제하세요. 삭제하면 샌드박스에만 저장된 파일이 제거됩니다.

CLI 포트 제어, 타이머, 파일 전송은 [클라우드 샌드박스 사용하기](../../sandboxes-cli/cloud/usage.md)를 참고하세요.
