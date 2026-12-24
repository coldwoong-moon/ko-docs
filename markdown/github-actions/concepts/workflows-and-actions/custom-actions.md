<!-- 원문: https://docs.github.com/en/actions/concepts/workflows-and-actions/custom-actions | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 사용자 지정 액션 소개

액션은 결합해서 작업을 만들고 워크플로를 사용자 지정할 수 있는 개별 태스크입니다. 직접 액션을 만들거나, GitHub 커뮤니티가 공유한 액션을 사용하고 사용자 지정할 수 있습니다.

## 사용자 지정 액션 소개

GitHub의 API나 공개된 서드파티 API와 통합하는 것을 포함해, 원하는 방식으로 리포지토리와 상호 작용하는 사용자 지정 코드를 작성해 액션을 만들 수 있습니다. 예를 들어 액션은 npm 모듈을 게시하거나, 긴급 이슈가 만들어질 때 SMS 알림을 보내거나, 프로덕션에 바로 쓸 수 있는 코드를 배포할 수 있습니다.

워크플로에서 사용할 액션을 직접 작성하거나, 만든 액션을 GitHub 커뮤니티와 공유할 수 있습니다. 만든 액션을 모두와 공유하려면 리포지토리가 공개여야 합니다.

액션은 머신에서 직접 실행하거나 Docker 컨테이너에서 실행할 수 있습니다. 액션의 입력, 출력, 환경 변수를 정의할 수 있습니다.

## 액션의 종류

!!! note "Note"

    Docker 컨테이너 액션, JavaScript 액션, 복합 액션을 만들 수 있습니다. 액션에는 액션의 입력, 출력, 실행 구성을 정의하는 메타데이터 파일이 필요합니다. 액션 메타데이터 파일은 YAML 구문을 사용하며, 파일 이름은 `action.yml` 또는 `action.yaml`이어야 합니다. 권장 형식은 `action.yml`입니다.

| 종류 | Linux | macOS | Windows |
| ---- | ----- | ----- | -------- |
| Docker 컨테이너 | ![지원됨](../../../../github-actions/img/octicon-check.svg){width="16"} | ![지원 안 됨](../../../../github-actions/img/octicon-x.svg){width="16"} | ![지원 안 됨](../../../../github-actions/img/octicon-x.svg){width="16"} |
| JavaScript | ![지원됨](../../../../github-actions/img/octicon-check.svg){width="16"} | ![지원됨](../../../../github-actions/img/octicon-check.svg){width="16"} | ![지원됨](../../../../github-actions/img/octicon-check.svg){width="16"} |
| 복합 액션 | ![지원됨](../../../../github-actions/img/octicon-check.svg){width="16"} | ![지원됨](../../../../github-actions/img/octicon-check.svg){width="16"} | ![지원됨](../../../../github-actions/img/octicon-check.svg){width="16"} |

### Docker 컨테이너 액션

Docker 컨테이너는 환경을 GitHub Actions 코드와 함께 패키징합니다. 액션을 사용하는 쪽에서 도구나 종속성을 걱정할 필요가 없으므로 더 일관되고 안정적인 작업 단위가 됩니다.

Docker 컨테이너를 사용하면 운영 체제, 종속성, 도구, 코드의 특정 버전을 사용할 수 있습니다. 특정 환경 구성에서 실행해야 하는 액션이라면 운영 체제와 도구를 사용자 지정할 수 있으므로 Docker가 이상적인 선택입니다. 컨테이너를 빌드하고 가져오는 데 걸리는 지연 시간 때문에 Docker 컨테이너 액션은 JavaScript 액션보다 느립니다.

Docker 컨테이너 액션은 Linux 운영 체제를 사용하는 러너에서만 실행할 수 있습니다. 자체 호스팅 러너가 Docker 컨테이너 액션을 실행하려면 Linux 운영 체제를 사용하고 Docker가 설치되어 있어야 합니다. 자체 호스팅 러너의 요구 사항에 대한 자세한 내용은 [자체 호스팅 러너 레퍼런스](../../reference/runners/self-hosted-runners.md#requirements-for-self-hosted-runner-machines)를 참고하세요.

### JavaScript 액션

JavaScript 액션은 러너 머신에서 직접 실행할 수 있으며, 액션 코드를 코드 실행에 사용하는 환경과 분리합니다. JavaScript 액션을 사용하면 액션 코드가 단순해지고 Docker 컨테이너 액션보다 빠르게 실행됩니다.

JavaScript 액션이 모든 GitHub 호스팅 러너(Ubuntu, Windows, macOS)와 호환되게 하려면, 작성하는 패키징된 JavaScript 코드가 순수 JavaScript여야 하고 다른 바이너리에 의존하지 않아야 합니다. JavaScript 액션은 러너에서 직접 실행되며 러너 이미지에 이미 있는 바이너리를 사용합니다.

Node.js 프로젝트를 개발한다면, GitHub Actions Toolkit이 개발 속도를 높이기 위해 프로젝트에서 사용할 수 있는 패키지를 제공합니다. 자세한 내용은 [actions/toolkit](https://github.com/actions/toolkit) 리포지토리를 참고하세요.

### 복합 액션

*복합* 액션을 사용하면 여러 워크플로 단계를 하나의 액션으로 결합할 수 있습니다. 예를 들어 이 기능으로 여러 run 명령을 하나의 액션으로 묶은 다음, 워크플로에서 그 액션을 사용해 묶인 명령을 단일 단계로 실행할 수 있습니다. 예제는 [복합 액션 만들기](../../tutorials/create-actions/create-a-composite-action.md)를 확인하세요.

## 다음 단계

사용자 지정 액션을 관리하는 방법은 [사용자 지정 액션 관리하기](../../how-tos/create-and-publish-actions/manage-custom-actions.md)를 참고하세요.
