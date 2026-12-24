<!-- 원문: https://docs.docker.com/docker-hub/repos/manage/builds/troubleshoot/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 자동 빌드 문제 해결하기

!!! warning "Warning"

    Docker Hub 자동 빌드는 사용 중단된 기능입니다. 2027년 4월 1일에 완전히 폐기됩니다. 지원되는 CI/CD 워크플로로 옮기려면 [마이그레이션 안내](migrate.md)를 참고하세요.

!!! note "Note"

    자동 빌드를 사용하려면 Docker Pro, Team 또는 Business 구독이 필요합니다.

## 실패하는 빌드

빌드가 실패하면 **General** 탭과 **Builds** 탭의 빌드 보고서 줄 옆에 **Retry** 아이콘이 나타납니다. **Build report** 페이지와 **Timeline logs**에도 **Retry** 버튼이 표시됩니다.

!!! note "Note"

    조직에 속한 저장소의 빌드 세부 정보를 보는 경우, 저장소에 `Read & Write` 접근 권한이 있어야만 **Cancel**과 **Retry** 버튼이 나타납니다.

자동 빌드에는 4시간의 실행 시간 제한이 있습니다. 빌드가 이 시간 제한에 도달하면 자동으로 취소되며 빌드 로그에 다음 메시지가 표시됩니다.

```text
2022-11-02T17:42:27Z The build was cancelled or exceeded the maximum execution time.
```

이 로그 메시지는 빌드를 직접 취소할 때와 같습니다. 빌드가 자동으로 취소되었는지 확인하려면 빌드 소요 시간을 확인하세요.

## 연결된 비공개 하위 모듈이 있는 저장소 빌드하기

Docker Hub는 저장소를 복제하고 빌드할 수 있도록 소스 코드 저장소에 배포 키를 설정합니다. 이 키는 특정 코드 저장소 하나에 대해서만 동작합니다. 소스 코드 저장소가 비공개 Git 하위 모듈을 사용하거나 빌드하기 위해 다른 비공개 저장소를 복제해야 한다면, Docker Hub는 이런 추가 저장소에 접근할 수 없으므로 빌드를 완료할 수 없고 빌드 타임라인에 오류가 기록됩니다.

이 문제를 해결하려면 `SSH_PRIVATE` 환경 변수를 사용해 배포 키를 재정의하고 Docker Hub의 빌드 시스템에 저장소 접근 권한을 부여하도록 자동 빌드를 설정할 수 있습니다.

!!! note "Note"

    팀용 자동 빌드를 사용하는 경우에는 대신 아래 과정을 사용하고 소스 코드 제공자의 서비스 사용자를 구성하세요. 소스 저장소에 대한 Docker Hub의 접근을 제한하기 위해 개인 계정에도 이 방법을 사용할 수 있습니다.

1. 빌드에만 사용할 SSH 키 쌍을 생성하고 소스 코드 제공자 계정에 공개 키를 추가합니다.

    이 단계는 선택 사항이지만, 다른 접근 권한을 제거하지 않고 빌드 전용 키 쌍을 취소할 수 있게 해 줍니다.

2. 키 쌍의 개인 키를 클립보드에 복사합니다.
3. Docker Hub에서 연결된 비공개 하위 모듈이 있는 저장소의 빌드 페이지로 이동합니다. (필요하다면 [여기의 단계를 따라](index.md#configure-automated-builds) 자동 빌드를 구성합니다.)
4. 화면 아래쪽에서 **Build Environment variables** 옆의 **plus** 아이콘을 선택합니다.
5. 새 환경 변수의 이름으로 `SSH_PRIVATE`을 입력합니다.
6. 키 쌍의 개인 키를 **Value** 필드에 붙여 넣습니다.
7. **Save**를 선택하거나, **Save and Build**를 선택해 이제 빌드가 완료되는지 검증합니다.

!!! note "Note"

    비공개 git 하위 모듈은 HTTPS가 아니라 SSH를 통한 git clone(`git@submodule.tld:some-submodule.git`)을 사용해 구성해야 합니다.
