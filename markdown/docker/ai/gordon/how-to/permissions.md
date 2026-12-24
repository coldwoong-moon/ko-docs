<!-- 원문: https://docs.docker.com/ai/gordon/how-to/permissions/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Gordon의 권한 모델

**요구 사항:** Docker Desktop [4.74.0](https://docs.docker.com/desktop/release-notes/#4740) 이상

Gordon은 시스템을 수정할 수 있는 도구나 작업을 사용하기 전에 해당 작업을 제안하고, 승인을 기다린 다음 실행합니다.

## 승인이 필요한 작업

기본적으로 다음 작업은 Gordon이 사용하기 전에 승인이 필요합니다.

- 셸에서 실행되는 명령
- 파일 쓰기 또는 변경
- 인터넷에서 정보 가져오기

## 승인이 필요 없는 작업

- 파일 읽기, 디렉터리 목록 조회(Gordon의 작업 디렉터리 밖도 포함)
- Docker 문서 검색
- 코드 분석 또는 오류 설명

## 권한 설정 구성하기

Gordon의 기본 권한 설정을 변경하려면 다음을 수행하세요.

1. Docker Desktop을 엽니다.
2. 사이드바에서 **Gordon**을 선택합니다.
3. 텍스트 입력란 아래쪽의 설정 아이콘을 선택합니다.

    ![세션 설정 아이콘](../../../../../docker/ai/gordon/images/gordon_permission_settings.avif)

**Basic** 탭에서는 Gordon이 도구를 사용하기 전에 권한을 요청할지 구성할 수 있습니다.

YOLO 모드를 활성화하여 권한 확인을 완전히 우회할 수도 있습니다.

새 권한 설정은 모든 세션에 즉시 적용됩니다.

## 세션 수준 권한

"Approve for this session"(Desktop) 또는 "A"(CLI)를 선택하면 Gordon은 현재 대화 중에 다시 묻지 않고 해당 도구를 사용할 수 있습니다.

예를 들면 다음과 같습니다.

```console
$ docker ai "check my containers and clean up stopped ones"

Gordon proposes:
  docker ps -a

Approve? [Y/n/a]: a

[Gordon executes docker ps -a]

Gordon proposes:
  docker container prune -f

[Executes automatically - you approved shell access for this session]
```

세션 권한은 다음과 같은 경우에 초기화됩니다.

- Gordon 보기를 닫을 때(Desktop)
- `docker ai`를 종료할 때(CLI)
- 새 대화를 시작할 때

## 보안 고려 사항

작업 디렉터리
: 작업 디렉터리는 파일 작업의 기본 컨텍스트를 설정합니다. 파일이나 디렉터리에 대한 Gordon의 접근을 제한하지는 않으며, Gordon은 이 디렉터리 밖의 파일도 읽을 수 있습니다.

승인 전 확인
: Gordon은 실수할 수 있습니다. 승인하기 전에 다음을 확인하세요.

- 명령이 의도와 일치하는지 확인합니다.
- 컨테이너 이름과 이미지 태그가 올바른지 확인합니다.
- 볼륨 마운트와 포트 매핑을 확인합니다.
- 중요한 로직이 있는 파일 변경 사항을 검토합니다.

작업을 이해할 수 없으면 Gordon에게 설명을 요청하거나, 거부하고 다른 방법을 요청하세요.

파괴적인 작업
: Gordon은 파괴적인 작업에 대해 경고하지만 막지는 않습니다. `docker container rm`, `docker system prune`, `docker volume rm` 같은 작업은 영구적인 데이터 손실을 일으킬 수 있습니다. 중요한 데이터를 먼저 백업하세요.

## 중지 및 되돌리기

실행 중인 Gordon을 중지하려면 `Ctrl+C`를 누르거나(CLI) **Cancel**을 선택합니다(Desktop).

Docker 명령이나 버전 관리를 사용하여 Gordon의 작업을 되돌립니다.

- Git에서 파일을 복원합니다.
- 중지된 컨테이너를 다시 시작합니다.
- 이미지를 다시 빌드합니다.
- 백업에서 볼륨을 다시 만듭니다.

작업 디렉터리의 모든 파일에 버전 관리를 사용하세요.

## 조직 제어

관리자는 Settings Management를 사용하여 조직 수준에서 Gordon의 기능을 제어할 수 있습니다.

사용할 수 있는 제어는 다음과 같습니다.

- Gordon을 완전히 비활성화
- 도구 기능 제한
- 작업 디렉터리 경계 설정

Business 구독의 경우 관리자가 Gordon을 활성화해야 사용자가 접근할 수 있습니다.

자세한 내용은 [Settings Management](../../../desktop/enterprise/hardened-desktop/settings-management/index.md)를 참고하세요.
