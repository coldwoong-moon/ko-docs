<!-- 원문: https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/deploy-to-environment | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 특정 환경에 배포하기

워크플로에 배포 환경을 지정합니다.

## 사전 요구 사항

워크플로에서 환경을 사용하려면 먼저 환경을 만들어야 합니다. [배포용 환경 관리하기](../../deploy/configure-and-manage-deployments/manage-environments.md#creating-an-environment)를 참고하세요.

## 워크플로에서 환경 사용하기

1. 편집할 워크플로 파일을 엽니다.
1. 다음 구문을 사용해 워크플로에 [`jobs.<job_id>.environment`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idenvironment) 키를 추가합니다.

    ```yaml
    jobs:
      JOB-ID:
        environment: ENVIRONMENT-NAME
    ```

    이제 선택한 작업에는 지정한 환경에 구성된 모든 규칙이 적용됩니다.

1. 필요에 따라 다음 구문을 사용해 환경의 배포 URL을 지정합니다.

    ```yaml
    jobs:
      JOB-ID:
        environment:
            name: ENVIRONMENT-NAME
            url: URL
    ```

    지정한 URL은 다음 위치에 표시됩니다.

    - 리포지토리의 배포 페이지
    - 워크플로 실행의 시각화 그래프
    - (풀 리퀘스트가 워크플로를 트리거한 경우) 풀 리퀘스트 타임라인의 "View deployment" 버튼

1. 필요에 따라 `deployment` 프로퍼티를 추가해 배포 객체가 만들어지지 않게 합니다. `false`로 설정하면 작업은 여전히 환경 시크릿과 변수에 접근할 수 있지만 GitHub 배포는 만들어지지 않습니다.

    ```yaml
    jobs:
      JOB-ID:
        environment:
            name: ENVIRONMENT-NAME
            deployment: false
    ```

    환경 시크릿이 필요하지만 실제로는 아무것도 배포하지 않는 CI나 테스트 작업에 유용합니다. 자세한 내용은 [GitHub Actions로 배포하기](../../deploy/configure-and-manage-deployments/control-deployments.md#using-environments-without-deployments)를 참고하세요.
