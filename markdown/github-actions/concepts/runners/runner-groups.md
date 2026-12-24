<!-- 원문: https://docs.github.com/en/actions/concepts/runners/runner-groups | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 러너 그룹

러너 그룹을 사용해 러너 접근을 제어하고 조직이나 엔터프라이즈 전체의 러너를 정리합니다.

## 러너 그룹 소개

조직 수준에서 러너 접근을 제어하기 위해 GitHub Team 요금제를 사용하는 조직은 러너 그룹을 사용할 수 있습니다. 러너 그룹은 러너를 모으고 그 주위에 보안 경계를 만드는 데 사용합니다.

러너 그룹에 접근 권한을 부여하면 조직의 러너 설정에 러너 그룹이 나열됩니다. 선택적으로 러너 그룹에 더 세분화된 리포지토리 접근 정책을 추가로 할당할 수 있습니다.

새 러너를 만들면 따로 지정하지 않는 한 자동으로 기본 그룹에 할당됩니다. 러너는 한 번에 하나의 그룹에만 속할 수 있습니다. 러너를 한 러너 그룹에서 다른 러너 그룹으로 옮길 수 있습니다.

러너 그룹은 인프라 전체의 러너에 일관된 접근 정책을 적용하는 데 도움이 됩니다.

러너 그룹으로 할 수 있는 일은 다음과 같습니다.

- 대형 러너와 자체 호스팅 러너 정리하기
- 특정 러너를 사용할 수 있는 조직과 리포지토리 제한하기
- 워크플로 파일에서 특정 러너 그룹으로 작업 라우팅하기
- 비용과 용량을 제어하기 위한 동시성 제한 설정하기

표준 GitHub 호스팅 러너를 비활성화해, Linux, Windows, macOS 작업이 표준 러너 레이블 대신 러너 그룹을 통해 실행되도록 요구할 수도 있습니다. 조직 수준 설정은 [조직의 GitHub Actions 비활성화 또는 제한하기](https://docs.github.com/en/organizations/managing-organization-settings/disabling-or-limiting-github-actions-for-your-organization)를 참고하세요. 엔터프라이즈 소유자라면 [엔터프라이즈에서 GitHub Actions 정책 적용하기](https://docs.github.com/en/admin/enforcing-policies/enforcing-policies-for-your-enterprise/enforcing-policies-for-github-actions-in-your-enterprise)를 참고하세요.

## 다음 단계

러너 그룹으로 대형 러너 접근을 제어하는 방법은 [대형 러너 접근 제어하기](../../how-tos/manage-runners/larger-runners/control-access.md)를 참고하세요.

특정 그룹의 러너로 작업을 라우팅하는 방법은 [작업의 러너 선택하기](../../how-tos/write-workflows/choose-where-workflows-run/choose-the-runner-for-a-job.md#choosing-runners-in-a-group)를 참고하세요.
