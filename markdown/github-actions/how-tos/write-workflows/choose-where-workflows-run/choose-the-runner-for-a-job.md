<!-- 원문: https://docs.github.com/en/actions/how-tos/write-workflows/choose-where-workflows-run/choose-the-runner-for-a-job | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 작업의 러너 선택하기

워크플로의 작업을 처리할 머신의 유형을 정의합니다.

## 개요

`jobs.<job_id>.runs-on`을 사용해 작업을 실행할 머신의 유형을 정의합니다.

- 대상 머신은 [GitHub 호스팅 러너](#choosing-github-hosted-runners), [대형 러너](#choosing-runners-in-a-group), [자체 호스팅 러너](#choosing-self-hosted-runners) 중 하나일 수 있습니다.
- 러너에 할당된 레이블, 그룹 멤버십, 또는 이 둘의 조합을 기준으로 러너를 지정할 수 있습니다.
- `runs-on`은 다음 형태로 제공할 수 있습니다.

    - 단일 문자열
    - 문자열이 들어 있는 단일 변수
    - 문자열, 문자열이 들어 있는 변수, 또는 이 둘의 조합으로 된 배열
    - `group` 또는 `labels` 키를 사용하는 `key: value` 쌍

- 문자열이나 변수의 배열을 지정하면, 워크플로는 지정한 `runs-on` 값과 모두 일치하는 러너에서 실행됩니다. 예를 들어 다음 작업은 `linux`, `x64`, `gpu` 레이블이 있는 자체 호스팅 러너에서만 실행됩니다.

    ```yaml
    runs-on: [self-hosted, linux, x64, gpu]
    ```

    자세한 내용은 [자체 호스팅 러너 선택하기](#choosing-self-hosted-runners)를 참고하세요.

- 배열에서 문자열과 변수를 섞어 사용할 수 있습니다. 예를 들면 다음과 같습니다.

    ```yaml
    on:
      workflow_dispatch:
        inputs:
          chosen-os:
            required: true
            type: choice
            options:
            - Ubuntu
            - macOS

    jobs:
      test:
        runs-on: [self-hosted, "${{ inputs.chosen-os }}"]
        steps:
        - run: echo Hello world!
    ```

- 워크플로를 여러 머신에서 실행하려면 [`jobs.<job_id>.strategy`](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idstrategy)를 사용하세요.

!!! note "Note"

    `self-hosted` 같은 단순한 문자열에는 따옴표가 필요하지 않지만, `"${{ inputs.chosen-os }}"` 같은 표현식에는 따옴표가 필요합니다.

## GitHub 호스팅 러너 선택하기

GitHub 호스팅 러너를 사용하면 각 작업은 `runs-on`에 지정된 러너 이미지의 새 인스턴스에서 실행됩니다.

GitHub 호스팅 러너를 사용할 때 runs-on의 값은 워크플로 레이블이나 러너 그룹의 이름입니다. 표준 GitHub 호스팅 러너의 레이블은 다음 표에 나와 있습니다.

자세한 내용은 [GitHub 호스팅 러너](../../../concepts/runners/github-hosted-runners.md)를 참고하세요.

### 공개 리포지토리용 표준 GitHub 호스팅 러너

공개 리포지토리의 경우, 아래 표에 있는 워크플로 레이블을 사용하는 작업은 해당 사양으로 실행됩니다. 단일 CPU 러너를 제외하면 각 GitHub 호스팅 러너는 GitHub가 호스팅하는 새 가상 머신(VM)입니다. 단일 CPU 러너는 공유 VM의 컨테이너에서 호스팅됩니다. [GitHub 호스팅 러너 레퍼런스](../../../reference/runners/github-hosted-runners.md#single-cpu-runners)를 참고하세요. 공개 리포지토리에서는 표준 GitHub 호스팅 러너를 무료로 무제한 사용할 수 있습니다.

| **가상 머신 / 컨테이너** | **프로세서(CPU)** | **메모리(RAM)** | **스토리지(SSD)** | **아키텍처** | **워크플로 레이블** |
| --- | --- | --- | --- | --- | --- |
| Linux | 1 | 5 GB | 14 GB | x64 | <code>[ubuntu-slim](https://github.com/actions/runner-images/blob/main/images/ubuntu-slim/ubuntu-slim-Readme.md)</code> |
| Linux | 4 | 16 GB | 14 GB | x64 | <code>[ubuntu-latest](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md)</code>, <code>[ubuntu-24.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md)</code>, <code>[ubuntu-22.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2204-Readme.md)</code>, <code>[ubuntu-26.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2604-Readme.md)</code> |
| Windows | 4 | 16 GB | 14 GB | x64 | <code>[windows-latest](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)</code>, <code>[windows-2025](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)</code>, <code>[windows-2025-vs2026](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)</code>, <code>[windows-2022](https://github.com/actions/runner-images/blob/main/images/windows/Windows2022-Readme.md)</code> |
| Linux | 4 | 16 GB | 14 GB | arm64 | <code>[ubuntu-24.04-arm](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Arm64-Readme.md)</code>, <code>[ubuntu-22.04-arm](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2204-Arm64-Readme.md)</code>, <code>[ubuntu-26.04-arm](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2604-Arm64-Readme.md)</code> |
| Windows | 4 | 16 GB | 14 GB | arm64 | <code>[windows-11-arm](https://github.com/actions/runner-images/blob/main/images/windows/Windows11-VS2026-Arm64-Readme.md)</code>, <code>[windows-11-vs2026-arm](https://github.com/actions/runner-images/blob/main/images/windows/Windows11-VS2026-Arm64-Readme.md)</code> |
| macOS | 4 | 14 GB | 14 GB | Intel | <code>[macos-15-intel](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-Readme.md)</code>, <code>[macos-26-intel](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-Readme.md)</code> |
| macOS | 3 (M1) | 7 GB | 14 GB | arm64 | <code>[macos-latest](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-arm64-Readme.md)</code>, <code>[macos-15](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-arm64-Readme.md)</code>, <code>[macos-26](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-arm64-Readme.md)</code>, <code>[xcode-27](https://github.com/actions/runner-images/blob/main/images/macos/xcode-27-arm64-Readme.md)</code> |

### 비공개 리포지토리용 표준 GitHub 호스팅 러너

비공개 리포지토리의 경우, 아래 표에 있는 워크플로 레이블을 사용하는 작업은 해당 사양의 가상 머신에서 실행됩니다. 이러한 러너는 GitHub 계정에 포함된 컴퓨팅 사용량에서 차감되며, 그 이후에는 분당 요금으로 청구됩니다. [Actions 러너 요금](https://docs.github.com/en/billing/reference/actions-runner-pricing)을 참고하세요.

| **가상 머신** | **프로세서(CPU)** | **메모리(RAM)** | **스토리지(SSD)** | **아키텍처** | **워크플로 레이블** |
| --- | --- | --- | --- | --- | --- |
| Linux | 1 | 5 GB | 14 GB | x64 | <code>[ubuntu-slim](https://github.com/actions/runner-images/blob/main/images/ubuntu-slim/ubuntu-slim-Readme.md)</code> |
| Linux | 2 | 8 GB | 14 GB | x64 | <code>[ubuntu-latest](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md)</code>, <code>[ubuntu-24.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md)</code>, <code>[ubuntu-22.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2204-Readme.md)</code>, <code>[ubuntu-26.04](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2604-Readme.md)</code> |
| Windows | 2 | 8 GB | 14 GB | x64 | <code>[windows-latest](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)</code>, <code>[windows-2025](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)</code>, <code>[windows-2025-vs2026](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-VS2026-Readme.md)</code>, <code>[windows-2022](https://github.com/actions/runner-images/blob/main/images/windows/Windows2022-Readme.md)</code> |
| Linux | 2 | 8 GB | 14 GB | arm64 | <code>[ubuntu-24.04-arm](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Arm64-Readme.md)</code>, <code>[ubuntu-22.04-arm](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2204-Arm64-Readme.md)</code>, <code>[ubuntu-26.04-arm](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2604-Arm64-Readme.md)</code> |
| Windows | 2 | 8 GB | 14 GB | arm64 | <code>[windows-11-arm](https://github.com/actions/runner-images/blob/main/images/windows/Windows11-VS2026-Arm64-Readme.md)</code>, <code>[windows-11-vs2026-arm](https://github.com/actions/runner-images/blob/main/images/windows/Windows11-VS2026-Arm64-Readme.md)</code> |
| macOS | 4 | 14 GB | 14 GB | Intel | <code>[macos-15-intel](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-Readme.md)</code>, <code>[macos-26-intel](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-Readme.md)</code> |
| macOS | 3 (M1) | 7 GB | 14 GB | arm64 | <code>[macos-latest](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-arm64-Readme.md)</code>, <code>[macos-15](https://github.com/actions/runner-images/blob/main/images/macos/macos-15-arm64-Readme.md)</code>, <code>[macos-26](https://github.com/actions/runner-images/blob/main/images/macos/macos-26-arm64-Readme.md)</code>, <code>[xcode-27](https://github.com/actions/runner-images/blob/main/images/macos/xcode-27-arm64-Readme.md)</code> |

GitHub는 표준 GitHub 호스팅 러너 외에도 GitHub Team과 GitHub Enterprise Cloud 요금제 고객에게 더 많은 코어와 디스크 공간, GPU 기반 머신, ARM 기반 머신 등 고급 기능을 갖춘 다양한 관리형 가상 머신을 제공합니다. 자세한 내용은 [대형 러너](../../../concepts/runners/larger-runners.md)를 참고하세요.

!!! note "Note"

    `-latest` 러너 이미지는 GitHub가 제공하는 최신 안정 이미지이며, 운영 체제 공급업체가 제공하는 운영 체제의 가장 최신 버전이 아닐 수 있습니다.

!!! warning "Warning"

    베타 이미지와 사용 중단된 이미지는 "있는 그대로(as-is)", "모든 결함을 포함한 상태로(with all faults)", "사용 가능한 대로(as available)" 제공되며, 서비스 수준 계약과 보증에서 제외됩니다. 베타 이미지는 고객 지원 대상이 아닐 수 있습니다.

#### 예제: 운영 체제 지정하기

```yaml
runs-on: ubuntu-latest
```

자세한 내용은 [GitHub 호스팅 러너](../../../concepts/runners/github-hosted-runners.md)를 참고하세요.

## 자체 호스팅 러너 선택하기

작업에 자체 호스팅 러너를 지정하려면 워크플로 파일에서 자체 호스팅 러너 레이블로 `runs-on`을 구성합니다.

자체 호스팅 러너에는 `self-hosted` 레이블이 있을 수 있습니다. 자체 호스팅 러너를 설정하면 기본적으로 `self-hosted` 레이블이 포함됩니다. `--no-default-labels` 플래그를 전달하면 self-hosted 레이블이 적용되지 않게 할 수 있습니다. 레이블을 사용해 운영 체제나 아키텍처 같은 러너 지정 옵션을 만들 수 있으며, `self-hosted`로 시작하고(반드시 맨 앞에 나열해야 함) 그 뒤에 필요한 레이블을 추가하는 레이블 배열을 제공하는 것이 좋습니다. 레이블 배열을 지정하면 작업은 지정한 레이블을 모두 가진 러너의 대기열에 들어갑니다.

!!! note "Note"

    Actions Runner Controller는 `self-hosted` 레이블을 지원하지 않습니다.

#### 예제: 레이블로 러너 선택하기

```yaml
runs-on: [self-hosted, linux]
```

자세한 내용은 [자체 호스팅 러너](../../../concepts/runners/self-hosted-runners.md)와 [워크플로에서 자체 호스팅 러너 사용하기](../../manage-runners/self-hosted-runners/use-in-a-workflow.md)를 참고하세요.

## 그룹의 러너 선택하기

`runs-on`으로 러너 그룹을 지정해, 그룹에 속한 어떤 러너에서든 작업이 실행되게 할 수 있습니다. 더 세밀하게 제어하려면 러너 그룹과 레이블을 함께 사용할 수도 있습니다.

러너 그룹에는 [대형 러너](../../../concepts/runners/larger-runners.md)나 [자체 호스팅 러너](../../manage-runners/self-hosted-runners/index.md)만 구성원으로 넣을 수 있습니다.

#### 예제: 그룹으로 작업 실행 위치 제어하기

이 예제에서는 러너가 `build-runners`라는 그룹에 추가되었습니다. `runs-on` 키는 `build-runners` 그룹에서 사용할 수 있는 러너로 작업을 보냅니다.

```yaml
name: learn-github-actions
on: [push]
jobs:
  check-bats-version:
    runs-on: 
      group: build-runners
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v7
        with:
          node-version: '14'
      - run: npm install -g bats
      - run: bats -v
```

#### 예제: 그룹과 레이블 결합하기

그룹과 레이블을 결합하면 러너는 두 요구 사항을 모두 충족해야 작업을 실행할 수 있습니다.

이 예제에서 `runs-on` 키는 `group`과 `labels`를 결합해, 그룹 안에서 일치하는 레이블도 있는 사용 가능한 러너로 작업을 라우팅합니다.

```yaml
name: learn-github-actions
on: [push]
jobs:
  check-bats-version:
    runs-on:
      group: ubuntu-runners
      labels: ubuntu-24.04-16core
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v7
        with:
          node-version: '14'
      - run: npm install -g bats
      - run: bats -v
```
