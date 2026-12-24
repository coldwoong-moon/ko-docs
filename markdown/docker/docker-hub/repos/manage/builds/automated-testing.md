<!-- 원문: https://docs.docker.com/docker-hub/repos/manage/builds/automated-testing/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 자동 저장소 테스트

!!! warning "Warning"

    Docker Hub 자동 빌드는 사용 중단된 기능입니다. 2027년 4월 1일에 완전히 폐기됩니다. 지원되는 CI/CD 워크플로로 옮기려면 [마이그레이션 안내](migrate.md)를 참고하세요.

!!! note "Note"

    자동 빌드를 사용하려면 Docker Pro, Team 또는 Business 구독이 필요합니다.

Docker Hub는 컨테이너를 사용해 소스 코드 저장소의 변경 사항을 자동으로 테스트할 수 있습니다. 모든 Docker Hub 저장소에서 `Autotest`를 활성화해 소스 코드 저장소의 각 풀 리퀘스트에 대해 테스트를 실행하는 지속적 통합 테스트 서비스를 만들 수 있습니다.

`Autotest`를 활성화하면 테스트 목적으로 이미지를 빌드하지만, 빌드된 이미지를 Docker 저장소에 자동으로 푸시하지는 않습니다. 빌드된 이미지를 Docker Hub 저장소에 푸시하려면 [자동 빌드](index.md)를 활성화하세요.

## 자동 테스트 파일 설정하기

자동 테스트를 설정하려면 실행할 테스트를 나열하는 `sut` 서비스를 정의하는 `docker-compose.test.yml` 파일을 만듭니다. `docker-compose.test.yml` 파일은 이미지를 빌드하는 데 사용하는 Dockerfile이 있는 디렉터리와 같은 디렉터리에 있어야 합니다.

예를 들면 다음과 같습니다.

```yaml
services:
  sut:
    build: .
    command: run_tests.sh
```

앞의 예는 저장소를 빌드하고, 빌드된 이미지를 사용하는 컨테이너 안에서 `run_tests.sh` 파일을 실행합니다.

이 파일에는 연결된 서비스를 원하는 만큼 정의할 수 있습니다. 유일한 요구 사항은 `sut`를 정의하는 것입니다. 이 서비스의 반환 코드가 테스트 통과 여부를 결정합니다. `sut` 서비스가 `0`을 반환하면 테스트가 통과하고, 그렇지 않으면 실패합니다.

!!! note "Note"

    `sut` 서비스와 [`depends_on`](../../../../reference/compose-file/workload-spec.md#depends_on)에 나열된 다른 모든 서비스만 시작됩니다. 다른 서비스의 변경 사항을 폴링하는 서비스가 있다면, 모든 서비스가 시작되도록 폴링하는 서비스를 [`depends_on`](../../../../reference/compose-file/workload-spec.md#depends_on) 목록에 포함하세요.

필요하다면 `docker-compose.test.yml` 파일을 둘 이상 정의할 수 있습니다. `.test.yml`로 끝나는 모든 파일이 테스트에 사용되며, 테스트는 순차적으로 실행됩니다. [사용자 지정 빌드 훅](advanced.md#override-build-test-or-push-commands)을 사용해 테스트 동작을 더 세밀하게 사용자 지정할 수도 있습니다.

!!! note "Note"

    자동 빌드를 활성화하면 자동 빌드도 `test.yml` 파일에 정의된 테스트를 실행합니다.

## 저장소에서 자동 테스트 활성화하기

소스 코드 저장소의 테스트를 활성화하려면 먼저 Docker Hub에 연결된 빌드 저장소를 만들어야 합니다. `Autotest` 설정은 [자동 빌드](index.md)와 같은 페이지에서 구성하지만, 자동 테스트를 사용하기 위해 자동 빌드를 활성화할 필요는 없습니다. 자동 빌드는 브랜치나 태그별로 활성화되며, 전혀 활성화하지 않아도 됩니다.

Autotest 설정과 관계없이 자동 빌드를 사용하도록 구성된 브랜치만 Docker 저장소에 이미지를 푸시합니다.

1. Docker Hub에 로그인하고 **My Hub** > **Repositories**를 선택합니다.

2. `Autotest`를 활성화하려는 저장소를 선택합니다.

3. 저장소 보기에서 **Builds** 탭을 선택합니다.

4. **Configure automated builds**를 선택합니다.

5. [자동 빌드](index.md)에 설명된 대로 자동 빌드 설정을 구성합니다.

    최소한 다음을 구성해야 합니다.

    * 소스 코드 저장소
    * 빌드 위치
    * 하나 이상의 빌드 규칙

6. **Autotest** 옵션을 선택합니다.

    다음 옵션을 사용할 수 있습니다.

    * `Off`: 추가 테스트 빌드를 하지 않습니다. 자동 빌드의 일부로 구성된 경우에만 테스트가 실행됩니다.

    * `Internal pull requests`: 빌드 규칙과 일치하는 브랜치에 대한 풀 리퀘스트의 테스트 빌드를 실행하되, 풀 리퀘스트가 같은 소스 저장소에서 온 경우에만 실행합니다.

    * `Internal and external pull requests`: 풀 리퀘스트가 외부 소스 저장소에서 온 경우를 포함해, 빌드 규칙과 일치하는 브랜치에 대한 모든 풀 리퀘스트의 테스트 빌드를 실행합니다.

    !!! important "Important"

        보안을 위해 공개 저장소에서는 외부 풀 리퀘스트에 대한 자동 테스트가 제한됩니다. 비공개 이미지는 풀하지 않으며 Docker Hub에 정의된 환경 변수를 사용할 수 없습니다. 자동 빌드는 평소처럼 계속 동작합니다.

7. **Save**를 선택해 설정을 저장하거나, **Save and build**를 선택해 저장하고 초기 테스트를 실행합니다.

## 테스트 결과 확인하기

저장소의 세부 정보 페이지에서 **Timeline**을 선택합니다.

이 탭에서 저장소의 대기 중, 진행 중, 성공, 실패한 빌드와 테스트 실행을 모두 볼 수 있습니다.

아무 타임라인 항목이나 선택해 각 테스트 실행의 로그를 볼 수 있습니다.
