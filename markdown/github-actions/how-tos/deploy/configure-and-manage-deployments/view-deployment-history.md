<!-- 원문: https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/view-deployment-history | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 배포 기록 보기

리포지토리의 현재 배포와 이전 배포를 확인하세요.

## 리포지토리의 배포 기록 보기

리포지토리의 배포 페이지에서 배포의 다음과 같은 측면을 볼 수 있습니다.

- 다양한 환경에서 현재 활성화된 배포
- 환경별로 필터링한 배포
- 리포지토리의 전체 배포 기록
- 배포를 트리거한 연결된 커밋
- 연결된 GitHub Actions 워크플로 로그
- 배포 URL(있는 경우)
- 각 배포와 관련된 원본 풀 리퀘스트와 브랜치
- 배포 상태. 배포 상태에 대한 자세한 내용은 [배포용 REST API 엔드포인트](https://docs.github.com/en/rest/deployments/deployments#about-deployments)를 참고하세요.

기본적으로 배포 페이지에는 선택된 환경의 현재 활성화된 배포와 모든 환경의 최근 배포 타임라인이 표시됩니다.

1. 리포지토리 홈 페이지의 오른쪽 사이드바에서 **Deployments**를 클릭합니다.
1. "Deployments" 페이지에서 배포 기록에 대한 다음 정보를 볼 수 있습니다.

    - **특정 환경의 최근 배포를 보려면** 왼쪽 사이드바의 "Environments" 섹션에서 환경을 클릭합니다.
    - **환경을 배포 기록 목록의 맨 위에 고정하려면** 리포지토리 관리자가 환경 오른쪽의 ![환경 고정](../../../../../github-actions/img/octicon-pin.svg){width="16"}을 클릭하면 됩니다. 최대 10개의 환경을 고정할 수 있습니다.
    - **배포를 트리거한 커밋을 보려면** 배포 기록 목록에서 보려는 배포의 커밋 메시지를 클릭합니다.

        !!! note "Note"

            리포지토리 외부의 포크에서 시작된 커밋의 배포에는 각 배포와 관련된 원본 풀 리퀘스트와 브랜치에 대한 링크가 표시되지 않습니다. 포크에 대한 자세한 내용은 [포크](https://docs.github.com/en/pull-requests/reference/forks)를 참고하세요.

    - **배포의 URL을 보려면** 배포 기록 목록에서 커밋 메시지 오른쪽의 ![배포 URL로 이동](../../../../../github-actions/img/octicon-link-external.svg){width="16"}을 클릭합니다.
    - **배포와 연결된 워크플로 실행 로그로 이동하려면** 배포 기록 목록에서 커밋 메시지 오른쪽의 ![로그 보기](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}를 클릭한 다음 **View logs**를 클릭합니다.

1. 선택적으로 배포 기록 목록을 필터링하려면 필터를 만듭니다.

    1. **Filter** 버튼을 클릭합니다.
    1. **Add a filter**를 클릭합니다.
    1. 배포 기록을 필터링할 한정자를 선택합니다.
    1. 선택한 한정자에 따라 "Operator"와 "Value" 열에 정보를 입력합니다.
    1. 선택적으로 다른 필터를 추가하려면 **Add a filter**를 클릭합니다.
    1. **Apply**를 클릭합니다.
