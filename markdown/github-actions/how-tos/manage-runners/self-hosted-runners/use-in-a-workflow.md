<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/use-in-a-workflow | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로에서 자체 호스팅 러너 사용하기

워크플로에서 자체 호스팅 러너를 사용하려면 레이블이나 그룹을 사용해 작업의 러너를 지정하면 됩니다.

## 리포지토리에서 사용 가능한 러너 보기

리포지토리에 대한 `repo: write` 액세스 권한이 있으면 리포지토리에서 사용할 수 있는 러너 목록을 볼 수 있습니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 왼쪽 사이드바의 "Management" 섹션에서 **Runners**를 클릭합니다.
1. 러너 목록의 위쪽에서 **Self-hosted runners** 탭을 클릭합니다.
1. 리포지토리에서 사용 가능한 자체 호스팅 러너 목록을 검토합니다. 이 목록에는 자체 호스팅 러너와 Actions Runner Controller로 만든 러너 스케일 세트가 모두 포함됩니다. 자세한 내용은 [Actions Runner Controller](../../../concepts/runners/actions-runner-controller.md)를 참고하세요.
1. 선택적으로 러너의 레이블을 복사해 워크플로에서 사용하려면 러너 오른쪽의 ![추가 옵션](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}을 클릭한 다음 **Copy label**을 클릭합니다.

!!! note "Note"

    엔터프라이즈 및 조직 소유자는 이 페이지에서 러너를 만들 수 있습니다. 새 러너를 만들려면 러너 목록의 오른쪽 위에서 **New runner**를 클릭해 리포지토리에 러너를 추가합니다.

    자세한 내용은 [대형 러너 관리하기](../larger-runners/manage-larger-runners.md)와 [자체 호스팅 러너 추가하기](add-runners.md)를 참고하세요.

## 기본 레이블을 사용해 작업 라우팅하기

자체 호스팅 러너는 GitHub Actions에 추가될 때 특정 레이블을 자동으로 받습니다. 이러한 레이블은 운영 체제와 하드웨어 플랫폼을 나타내는 데 사용됩니다.

- `self-hosted`: 자체 호스팅 러너에 적용되는 기본 레이블입니다.
- `linux`, `windows` 또는 `macOS`: 운영 체제에 따라 적용됩니다.
- `x64`, `ARM` 또는 `ARM64`: 하드웨어 아키텍처에 따라 적용됩니다.

워크플로의 YAML을 사용해 이러한 레이블의 조합으로 작업을 보낼 수 있습니다. 이 예에서는 세 레이블과 모두 일치하는 자체 호스팅 러너가 작업을 실행할 수 있습니다.

```yaml
runs-on: [self-hosted, linux, ARM64]
```

- `self-hosted` - 자체 호스팅 러너에서 이 작업을 실행합니다.
- `linux` - Linux 기반 러너만 사용합니다.
- `ARM64` - ARM64 하드웨어 기반 러너만 사용합니다.

기본 레이블 없이 개별 자체 호스팅 러너를 만들려면 러너를 만들 때 `--no-default-labels` 플래그를 전달하세요.

## 사용자 지정 레이블을 사용해 작업 라우팅하기

언제든지 사용자 지정 레이블을 만들어 자체 호스팅 러너에 할당할 수 있습니다. 사용자 지정 레이블을 사용하면 레이블이 지정된 방식에 따라 특정 유형의 자체 호스팅 러너로 작업을 보낼 수 있습니다.

예를 들어 특정 유형의 그래픽 하드웨어가 필요한 작업이 있으면 `gpu`라는 사용자 지정 레이블을 만들어 해당 하드웨어가 설치된 러너에 할당할 수 있습니다. 그러면 할당된 레이블과 모두 일치하는 자체 호스팅 러너가 작업을 실행할 수 있습니다.

이 예는 기본 레이블과 사용자 지정 레이블을 결합한 작업을 보여 줍니다.

```yaml
runs-on: [self-hosted, linux, x64, gpu]
```

- `self-hosted` - 자체 호스팅 러너에서 이 작업을 실행합니다.
- `linux` - Linux 기반 러너만 사용합니다.
- `x64` - x64 하드웨어 기반 러너만 사용합니다.
- `gpu` - 이 사용자 지정 레이블은 GPU 하드웨어가 설치된 자체 호스팅 러너에 수동으로 할당되었습니다.

이러한 레이블은 누적되어 작동하므로 자체 호스팅 러너가 작업을 처리하려면 네 레이블이 모두 있어야 합니다.

## 그룹을 사용해 작업 라우팅하기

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

## 레이블과 그룹을 사용해 작업 라우팅하기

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
