<!-- 원문: https://docs.docker.com/extensions/non-marketplace/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Marketplace 외부 확장

!!! important "Important"

    Docker Extensions는 클래식 UI에서만 사용할 수 있습니다.

## Marketplace에 없는 확장 설치하기

!!! warning "Warning"

    Marketplace 외부에서 설치한 확장은 Docker의 검토 과정을 거치지 않았습니다. 모든 Docker 확장과 마찬가지로 호스트 수준 권한으로 실행됩니다. 바이너리를 설치하고, Docker Engine에 접근하고, 명령을 호출하고, 머신의 파일에 접근할 수 있습니다. 게시자를 신뢰하고 출처를 확인한 경우에만 설치하세요.

Extensions Marketplace는 Docker Desktop 안에서 확장을 설치할 수 있는 신뢰할 수 있는 공식 장소입니다. 이곳의 확장은 Docker의 검토 과정을 거쳤습니다. 하지만 확장 작성자를 신뢰한다면 다른 확장도 Docker Desktop에 설치할 수 있습니다.

Docker 확장의 특성상(즉, Docker 이미지이므로) 사용자가 확장의 소스 코드를 게시한 다른 곳도 찾을 수 있습니다. 예를 들어 GitHub나 GitLab에 있거나, DockerHub나 GHCR 같은 이미지 레지스트리에 호스팅되어 있을 수도 있습니다.
커뮤니티에서 개발한 확장이나 회사 내부에서 팀 동료가 개발한 확장을 설치할 수 있습니다. Marketplace의 확장만 설치할 수 있는 것은 아닙니다.

!!! note "Note"

    **Allow only extensions distributed through the Docker Marketplace** 옵션이 비활성화되어 있는지 확인하세요. 그렇지 않으면 Marketplace에 등록되지 않은 확장을 Extension SDK 도구로 설치할 수 없습니다.
    이 옵션은 **Settings**에서 변경할 수 있습니다.

Marketplace에 없는 확장을 설치하려면 Docker Desktop에 함께 제공되는 Extensions CLI를 사용할 수 있습니다.

터미널에서 `docker extension install IMAGE[:TAG]`를 입력하면 이미지 참조와 선택적 태그로 확장을 설치할 수 있습니다. 대화형 확인을 생략하려면 `-f` 또는 `--force` 플래그를 사용하세요.

Docker Desktop Dashboard로 이동하면 새로 설치된 확장을 볼 수 있습니다.

## 설치된 확장 목록 보기

확장을 Marketplace에서 설치했든 Extensions CLI를 사용해 수동으로 설치했든, `docker extension ls` 명령으로 설치된 확장 목록을 표시할 수 있습니다.
출력에는 확장 ID, 제공자, 버전, 제목, 그리고 확장이 백엔드 컨테이너를 실행하는지 또는 호스트에 바이너리를 배포했는지가 포함됩니다. 예를 들면 다음과 같습니다.

```console
$ docker extension ls
ID                  PROVIDER            VERSION             UI                    VM                  HOST
john/my-extension   John                latest              1 tab(My-Extension)   Running(1)          -
```

Docker Desktop Dashboard로 이동해 **Add Extensions**를 선택하고 **Managed** 탭에서 새로 설치된 확장을 확인하세요.
확장이 Marketplace에서 설치되지 않았음을 나타내는 `UNPUBLISHED` 레이블이 표시됩니다.

## 확장 업데이트하기

Marketplace에 없는 확장을 업데이트하려면 터미널에서 `docker extension update IMAGE[:TAG]`를 입력하세요. 여기서 `TAG`는 이미 설치된 확장과 달라야 합니다.

예를 들어 `docker extension install john/my-extension:0.0.1`로 확장을 설치했다면 `docker extension update john/my-extension:0.0.2`를 실행해 업데이트할 수 있습니다.
Docker Desktop Dashboard로 이동하면 업데이트된 새 확장을 볼 수 있습니다.

!!! note "Note"

    Marketplace를 통해 설치하지 않은 확장은 Docker Desktop의 업데이트 알림을 받지 않습니다.

## 확장 제거하기

Marketplace에 없는 확장을 제거하려면 Marketplace의 **Managed** 탭으로 이동해 **Uninstall** 버튼을 선택하거나, 터미널에서 `docker extension uninstall IMAGE[:TAG]`를 입력하세요.
