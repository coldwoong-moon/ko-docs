<!-- 원문: https://docs.github.com/en/actions/tutorials/migrate-to-github-runners | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 자체 호스팅 러너에서 GitHub 호스팅 러너로 마이그레이션하기

현재 CI 인프라를 평가하고 워크플로를 자체 호스팅 러너에서 GitHub 호스팅 러너로 마이그레이션하는 방법을 알아보세요.

GitHub 호스팅 러너나 자체 호스팅 러너에서 워크플로를 실행하거나 여러 러너 유형을 혼합해 사용할 수 있습니다.

이 튜토리얼에서는 현재 러너 사용 현황을 평가한 다음 워크플로를 자체 호스팅 러너에서 GitHub 호스팅 러너로 효율적으로 마이그레이션하는 방법을 보여 줍니다.

## 1. 현재 CI 인프라 평가하기

자체 호스팅 러너에서 GitHub 호스팅 대형 러너로의 마이그레이션은 현재 CI 인프라를 철저히 평가하는 것에서 시작합니다. 시간을 들여 사양과 환경을 신중하게 맞추면 다른 러너에서 워크플로를 실행하기 시작할 때 문제를 해결하는 데 드는 시간을 최소화할 수 있습니다.

1. CPU 코어, RAM, 스토리지, 칩 아키텍처, 운영 체제를 포함해 워크플로를 실행하는 데 사용되는 각 머신 사양의 인벤토리를 만듭니다.
1. 러너 그룹에 속하거나 레이블이 있는 러너가 있는지 기록합니다. 이 정보를 사용해 워크플로를 새 러너로 마이그레이션하는 작업을 간소화할 수 있습니다.
1. 워크플로가 의존하는 사용자 지정 이미지와 미리 설치된 종속성을 문서화합니다. 이는 마이그레이션 전략에 영향을 미치기 때문입니다.
1. 현재 자체 호스팅 러너를 대상으로 하는 워크플로와 그 이유를 파악합니다. 예를 들어 GitHub Actions 사용량 메트릭에서 **Jobs** 탭을 사용하고 러너 레이블(예: `self-hosted` 또는 사용자 지정 레이블)로 필터링해 해당 레이블을 사용하는 리포지토리와 작업을 확인합니다. 특정 워크플로 파일을 확인해야 하는 경우 코드 검색을 사용해 `runs-on: self-hosted` 또는 다른 자체 호스팅 레이블을 참조하는 워크플로 파일을 찾을 수도 있습니다.
1. 비공개 네트워크 리소스(예: 내부 패키지 레지스트리, 비공개 API, 데이터베이스 또는 온프레미스 서비스)에 접근하는 워크플로를 파악합니다. 이러한 워크플로에는 추가 네트워킹 구성이 필요할 수 있기 때문입니다.

## 2. 처리 요구 사항을 GitHub 호스팅 러너 유형에 매핑하기

GitHub는 Linux, Windows, macOS 등 여러 운영 체제에서 관리형 러너를 제공하며 GPU 지원 머신 옵션도 제공합니다. [대형 러너 레퍼런스](../reference/runners/larger-runners.md)를 참고하세요.

1. 인벤토리에 있는 각 머신 사양을 적합한 GitHub 호스팅 러너 사양에 매핑합니다.
1. 적합한 GitHub 호스팅 러너가 없는 자체 호스팅 러너를 기록해 둡니다.
1. 자체 호스팅 러너에서 계속 실행해야 하는 워크플로를 마이그레이션 계획에서 제외합니다.

## 3. 용량 요구 사항 추정하기

GitHub 호스팅 러너를 프로비저닝하기 전에 워크플로에 필요한 컴퓨팅 용량을 추정하세요. 현재 자체 호스팅 러너 사용량을 검토하면 적절한 러너 크기를 선택하고, 동시성 한도를 설정하고, 잠재적인 비용 변화를 예측하는 데 도움이 됩니다.

1. GitHub의 오른쪽 위 모서리에서 프로필 사진을 클릭한 다음 **Organizations**를 클릭합니다.
1. 조직의 이름을 클릭합니다.
1. 조직 이름 아래에서 **Insights**를 클릭합니다.

    ![조직의 가로 탐색 모음 스크린샷. 그래프 아이콘과 "Insights"라는 레이블이 있는 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../github-actions/img/help/organizations/org-nav-insights-tab.png.webp)

1. "Insights" 탐색 메뉴에서 **Actions Usage Metrics**를 클릭합니다.
1. 보려는 메트릭이 포함된 탭을 클릭합니다. [GitHub Actions 메트릭 소개](../concepts/metrics.md)를 참고하세요.
1. 다음 데이터 요소를 검토해 호스팅 러너 용량을 추정합니다.

    - **사용한 총 시간(분)**: 기준 컴퓨팅 수요를 추정하는 데 도움이 됩니다.
    - **워크플로 실행 수**: 더 많은 동시성이 필요할 수 있는 활동이 가장 많은 시간대를 파악합니다.
    - **OS 유형별 작업 분포**: Linux, Windows, macOS 러너를 적절한 비율로 프로비저닝할 수 있게 합니다.
    - **러너 레이블(Jobs 탭)**: 러너 레이블로 필터링해 레이블이 사용되는 위치를 파악합니다.

1. 확인한 내용을 용량 계획으로 전환합니다.

    - 적절한 경우 사용량이 많은 워크플로를 더 큰 러너 크기에 맞춥니다.
    - 미리 빌드된 이미지나 사용자 지정 이미지를 사용하면 실행 시간을 줄일 수 있는 워크플로를 파악합니다.
    - 일반적으로 동시에 실행되는 작업 수를 확인해 동시성을 추정합니다.

1. 부족한 부분을 기록해 둡니다.

    - 현재 호스팅 러너 이미지가 지원하지 않는 필수 종속성이 있는 워크플로.
    - 실행 시간이 비정상적으로 길거나 맞춤형 환경이 필요한 작업. (이러한 작업에는 사용자 지정 이미지가 필요할 수 있습니다.)

용량 계획은 다음 단계에서 프로비저닝할 러너 수, 사용할 머신 유형, 러너 그룹과 정책을 구성하는 방법을 정하는 지침이 됩니다.

## 4. 러너 그룹 및 정책 구성하기

용량 요구 사항을 추정한 후에는 GitHub 호스팅 러너를 적절한 조직과 워크플로에서 사용할 수 있도록 러너 그룹과 접근 정책을 구성하세요.

러너를 프로비저닝하기 전에 러너 그룹을 구성하면 마이그레이션 때문에 실수로 접근 권한이 너무 넓게 열리거나 예기치 않게 비용이 증가하지 않게 하는 데 도움이 됩니다.

1. 엔터프라이즈 수준에서 러너 그룹을 만들어 호스팅 러너를 사용할 수 있는 대상을 정의합니다. [대형 러너 접근 제어하기](../how-tos/manage-runners/larger-runners/control-access.md)를 참고하세요.

    러너 그룹을 사용해 조직, 리포지토리 또는 워크플로별로 접근 범위를 지정하세요. 자체 호스팅 러너에서 마이그레이션하는 경우 가능하면 기존 러너 그룹 이름이나 레이블을 재사용하는 것을 고려하세요. 이렇게 하면 GitHub 호스팅 러너로 전환할 때 워크플로가 변경 없이 계속 작동할 수 있습니다.

1. 적절한 그룹에 새 GitHub 호스팅 러너를 추가하고 3단계에서 파악한 사용 패턴에 따라 동시성 한도를 설정합니다. 자동 크기 조정에 대한 자세한 내용은 [대형 러너 관리하기](../how-tos/manage-runners/larger-runners/manage-larger-runners.md#configuring-autoscaling-for-larger-runners)를 참고하세요.
1. 정책 설정을 검토해 의도한 워크플로에서만 러너를 사용하는지 확인합니다. 예를 들어 특정 리포지토리로 사용을 제한하거나 신뢰할 수 없는 워크플로가 더 강력한 머신 유형에 접근하지 못하게 합니다.

## 5. GitHub 호스팅 러너 설정하기

다음으로 앞에서 파악한 머신 유형과 용량에 따라 GitHub 호스팅 러너를 프로비저닝하세요.

1. 워크플로 요구 사항에 맞는 머신 크기와 운영 체제를 선택합니다. 사용할 수 있는 이미지와 사양은 [대형 러너 레퍼런스](../reference/runners/larger-runners.md#runner-images)를 참고하세요.
1. 각 러너를 러너 그룹에 할당하고 동시성 한도를 구성해 동시에 실행할 수 있는 작업 수를 제어합니다.
1. 이미지 유형을 선택합니다.

    - 유지 관리되고 자주 업데이트되는 환경이 필요하면 GitHub 관리형 이미지를 사용합니다.
    - 설정 시간을 줄이기 위해 미리 설치된 종속성이 필요하면 사용자 지정 이미지를 사용합니다. [사용자 지정 이미지 사용하기](../how-tos/manage-runners/larger-runners/use-custom-images.md)를 참고하세요.

1. 환경 변수, 소프트웨어 설치 또는 시작 스크립트 같은 필요한 사용자 지정을 적용합니다. 더 많은 예는 [GitHub 호스팅 러너 사용자 지정하기](../how-tos/manage-runners/github-hosted-runners/customize-runners.md)를 참고하세요.
1. 러너가 내부 리소스에 접근해야 하는 경우 선택적으로 비공개 네트워킹을 구성합니다. [GitHub 호스팅 러너의 프라이빗 네트워킹](../concepts/runners/private-networking.md)을 참고하세요.

### 비공개 연결 옵션 구성하기

워크플로가 비공개 리소스(예: 내부 패키지 레지스트리, 비공개 API, 데이터베이스 또는 온프레미스 서비스)에 접근해야 하는 경우 네트워크 및 보안 요구 사항에 맞는 접근 방식을 선택하세요.

#### Azure 비공개 네트워킹 구성하기

내부 리소스에 안전하게 접근하려면 Azure Virtual Network(VNET) 내에서 GitHub 호스팅 러너를 실행하세요.

1. Azure Virtual Network(VNET)를 만들고 러너용 서브넷과 네트워크 보안 그룹을 구성합니다.
1. 러너 그룹에 대해 Azure 비공개 네트워킹을 활성화합니다. [엔터프라이즈의 GitHub 호스팅 러너용 프라이빗 네트워킹 구성하기](https://docs.github.com/en/admin/configuring-settings/configuring-private-networking-for-hosted-compute-products/configuring-private-networking-for-github-hosted-runners-in-your-enterprise#1-add-a-new-network-configuration-for-your-enterprise)를 참고하세요.
1. NSG와 방화벽 규칙 같은 네트워크 구성을 적용해 수신 및 송신 트래픽을 제어합니다.
1. 비공개 네트워킹이 구성된 러너 그룹을 사용하도록 워크플로의 대상 지정을 업데이트합니다.

자세한 지침은 다음을 참고하세요.

- [조직의 GitHub 호스팅 러너용 프라이빗 네트워킹 구성하기](https://docs.github.com/en/organizations/managing-organization-settings/configuring-private-networking-for-github-hosted-runners-in-your-organization)
- [엔터프라이즈의 GitHub 호스팅 러너용 프라이빗 네트워킹 구성하기](https://docs.github.com/en/admin/configuring-settings/configuring-private-networking-for-hosted-compute-products/configuring-private-networking-for-github-hosted-runners-in-your-enterprise)

#### WireGuard 오버레이 네트워크를 사용해 연결하기

Azure 비공개 네트워킹을 적용할 수 없는 경우(예: 대상 네트워크가 온프레미스나 다른 클라우드에 있는 경우) WireGuard 같은 VPN 오버레이를 사용해 비공개 리소스에 대한 네트워크 수준의 접근을 제공할 수 있습니다.

자세한 지침과 예는 [WireGuard로 네트워크 오버레이 만들기](../how-tos/manage-runners/github-hosted-runners/connect-to-a-private-network/connect-with-wireguard.md)를 참고하세요.

#### 비공개 리소스에 대한 신뢰할 수 있는 접근을 위해 API 게이트웨이와 함께 OIDC 사용하기

러너가 비공개 네트워크에 참여할 필요가 없다면 OIDC를 사용해 API 게이트웨이를 통해 노출하는 서비스에 대한 신뢰할 수 있는 단기 접근을 설정할 수 있습니다. 이 접근 방식은 수명이 긴 시크릿의 필요성을 줄이고 워크플로에 필요한 특정 엔드포인트로 네트워크 접근을 제한할 수 있습니다.

자세한 지침과 예는 [OIDC로 API 게이트웨이 사용하기](../how-tos/manage-runners/github-hosted-runners/connect-to-a-private-network/connect-with-oidc.md)를 참고하세요.

## 6. 새 러너를 사용하도록 워크플로 업데이트하기

GitHub 호스팅 러너를 구성한 후에는 해당 러너를 대상으로 하도록 워크플로 파일을 업데이트하세요.

1. 자체 호스팅 러너에서 사용하던 것과 같은 러너 그룹 이름에 새 러너를 할당했다면 기존 레이블을 재사용합니다. 이 경우 워크플로는 변경 없이 자동으로 새 러너를 사용합니다.
1. 새 러너 그룹이나 레이블을 만들었다면 워크플로 YAML 파일의 runs-on 필드를 업데이트합니다. 예를 들면 다음과 같습니다.

    ```yaml
    jobs:
      build:
        runs-on: [github-larger-runner, linux-x64]
        steps:
          - name: Checkout code
            uses: actions/checkout@v6
          - name: Build project
            run: make build
    ```

1. 자체 호스팅 레이블(예: `self-hosted`, `linux-x64` 또는 사용자 지정 레이블)에 대한 하드 코딩된 참조가 있는지 확인하고 적절한 GitHub 호스팅 러너 레이블로 바꿉니다.
1. 업데이트된 각 워크플로를 테스트해 새 러너에서 올바르게 실행되는지 확인합니다. 환경 차이나 누락된 종속성과 관련된 문제가 있는지 모니터링합니다.

## 7. 사용하지 않는 자체 호스팅 러너 제거하기

워크플로를 업데이트하고 GitHub 호스팅 러너에서 테스트한 후에는 더 이상 필요하지 않은 자체 호스팅 러너를 제거하세요. 이렇게 하면 작업이 실수로 오래된 인프라를 대상으로 하지 않습니다. [자체 호스팅 러너 제거하기](../how-tos/manage-runners/self-hosted-runners/remove-runners.md)를 참고하세요.

자체 호스팅 러너를 제거하기 전에 완전히 마이그레이션했는지 확인하세요.

- GitHub Actions 사용량 메트릭에서 **Jobs** 탭을 사용하고 러너 레이블(예: `self-hosted` 또는 사용자 지정 레이블)로 필터링해 아직 자체 호스팅 러너를 사용하는 리포지토리나 작업이 없는지 확인합니다.
