<!-- 원문: https://docs.github.com/en/actions/concepts/billing-and-usage | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 청구와 사용량

요금제에 포함된 GitHub Actions 사용량, 요금이 부과되는 시점, 관리자가 관리할 수 있는 사용량 제한을 이해합니다.

## GitHub Actions 청구 소개

공개 리포지토리의 표준 GitHub 호스팅 러너와 자체 호스팅 러너에서는 GitHub Actions를 무료로 사용할 수 있습니다. [작업의 러너 선택하기](../how-tos/write-workflows/choose-where-workflows-run/choose-the-runner-for-a-job.md#standard-github-hosted-runners-for-public-repositories)를 참고하세요.

비공개 리포지토리의 경우 각 GitHub 계정은 요금제에 따라 스토리지와 매월 포함된 컴퓨팅 사용량을 받습니다. 조건에 맞는 러너 사용 비용은 포함된 컴퓨팅 사용량에서 차감되며, 이 사용량은 클라우드 샌드박스 컴퓨팅과 메모리에도 사용할 수 있습니다. 추가 사용량은 계정에 청구됩니다. 자세한 내용은 [GitHub Actions 청구](https://docs.github.com/en/billing/concepts/product-billing/github-actions)를 참고하세요.

## 사용 가능 여부

GitHub Actions는 모든 GitHub 제품에서 사용할 수 있지만, 레거시 리포지토리별 요금제를 사용하는 계정이 소유한 비공개 리포지토리에서는 사용할 수 없습니다. [GitHub 요금제](https://docs.github.com/en/get-started/learning-about-github/githubs-plans)를 참고하세요.

## 사용량 제한과 정책

GitHub 호스팅 러너를 사용할 때 GitHub Actions 사용량에는 여러 제한이 있습니다. [Actions 제한](../reference/limits.md)을 참고하세요.

사용량 제한 외에도 [GitHub Terms of Service](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service)의 범위 안에서 GitHub Actions를 사용해야 합니다. GitHub Actions 관련 약관에 대한 자세한 내용은 [GitHub Additional Product Terms](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features#actions)를 참고하세요.

## GitHub Actions 사용량 메트릭

조직 소유자와 "View organization Actions metrics" 권한이 있는 사용자는 조직의 GitHub Actions 사용량 메트릭을 볼 수 있습니다. 이러한 메트릭은 Actions 시간(분)이 어디에서 어떻게 사용되고 있는지 이해하는 데 도움이 됩니다. 자세한 내용은 [조직의 GitHub Actions 메트릭 보기](https://docs.github.com/en/enterprise-cloud@latest/organizations/collaborating-with-groups-in-organizations/viewing-github-actions-metrics-for-your-organization)를 참고하세요.

사용량 메트릭을 볼 때 GitHub Actions 사용량 메트릭에는 분 배수(minute multiplier)가 적용되지 않는다는 점을 기억하는 것이 중요합니다. 청구서를 이해하는 데 도움이 될 *수는* 있지만, 주된 목적은 조직에서 Actions 시간(분)이 어디에서 어떻게 사용되고 있는지 이해하도록 돕는 것입니다.

분 배수에 대한 자세한 내용은 [GitHub Actions 청구](https://docs.github.com/en/billing/concepts/product-billing/github-actions#baseline-minute-costs)를 참고하세요.

## 재사용 가능한 워크플로의 청구

워크플로를 재사용하면 청구는 항상 호출하는 워크플로와 연관됩니다. GitHub 호스팅 러너의 할당은 항상 호출하는 쪽의 컨텍스트만 사용해 평가됩니다. 호출하는 쪽은 호출되는 리포지토리의 GitHub 호스팅 러너를 사용할 수 없습니다.

자세한 내용은 [워크플로 재사용하기](../how-tos/reuse-automations/reuse-workflows.md)를 참고하세요.

## 다음 단계

리포지토리, 조직, 엔터프라이즈 계정의 GitHub Actions 사용량과 보존 정책을 관리할 수 있습니다. 자세한 내용은 다음을 참고하세요.

- [리포지토리의 GitHub Actions 설정 관리하기](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository)
- [조직의 검사, 워크플로 실행, 커밋 상태, 아티팩트, 로그 보존 기간 구성하기](https://docs.github.com/en/organizations/managing-organization-settings/configuring-the-retention-period-for-github-actions-artifacts-and-logs-in-your-organization)
- [조직의 GitHub Actions 비활성화 또는 제한하기](https://docs.github.com/en/organizations/managing-organization-settings/disabling-or-limiting-github-actions-for-your-organization)
- [엔터프라이즈에서 GitHub Actions 정책 적용하기](https://docs.github.com/en/admin/enforcing-policies/enforcing-policies-for-your-enterprise/enforcing-policies-for-github-actions-in-your-enterprise)
