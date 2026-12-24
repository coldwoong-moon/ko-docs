<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/github-hosted-runners/customize-runners | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub 호스팅 러너 사용자 지정하기

워크플로의 일부로 GitHub 호스팅 러너에 추가 소프트웨어를 설치할 수 있습니다.

GitHub 호스팅 러너에 추가 소프트웨어 패키지가 필요하면 워크플로의 일부로 패키지를 설치하는 작업을 만들 수 있습니다.

기본적으로 이미 설치되어 있는 패키지를 확인하려면 [GitHub 호스팅 러너](../../../concepts/runners/github-hosted-runners.md#preinstalled-software-for-github-owned-images)를 참고하세요.

이 가이드에서는 GitHub 호스팅 러너에 추가 소프트웨어를 설치하는 작업을 만드는 방법을 보여 줍니다.

## Ubuntu 러너에 소프트웨어 설치하기

다음 예는 작업의 일부로 `apt` 패키지를 설치하는 방법을 보여 줍니다.

```yaml
name: Build on Ubuntu
on: push

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Check out repository code
        uses: actions/checkout@v6
      - name: Install jq tool
        run: |
          sudo apt-get update
          sudo apt-get install jq
```

!!! note "Note"

    패키지를 설치하기 전에 항상 `sudo apt-get update`를 실행하세요. `apt` 인덱스가 오래된 경우 이 명령이 사용 가능한 패키지를 가져와 다시 인덱싱하므로 패키지 설치 실패를 방지하는 데 도움이 됩니다.

## macOS 러너에 소프트웨어 설치하기

다음 예는 작업의 일부로 Brew 패키지와 cask를 설치하는 방법을 보여 줍니다.

```yaml
name: Build on macOS
on: push

jobs:
  build:
    runs-on: macos-latest
    steps:
      - name: Check out repository code
        uses: actions/checkout@v6
      - name: Install GitHub CLI
        run: |
          brew update
          brew install gh
      - name: Install Microsoft Edge
        run: |
          brew update
          brew install --cask microsoft-edge
```

## Windows 러너에 소프트웨어 설치하기

다음 예는 작업의 일부로 [Chocolatey](https://community.chocolatey.org/packages)를 사용해 GitHub CLI를 설치하는 방법을 보여 줍니다.

```yaml
name: Build on Windows
on: push
jobs:
  build:
    runs-on: windows-latest
    steps:
      - run: choco install gh
      - run: gh version
```
