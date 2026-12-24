<!-- 원문: https://docs.github.com/en/actions/tutorials/build-and-test-code/xamarin-apps | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Xamarin 애플리케이션 빌드와 테스트

GitHub Actions에서 Xamarin 애플리케이션을 빌드하고 테스트하는 지속적 통합(CI) 워크플로를 만드는 방법을 알아보세요.

## 소개

이 가이드에서는 Xamarin 프로젝트의 지속적 통합(CI)을 수행하는 워크플로를 만드는 방법을 보여 줍니다. 이 워크플로를 만들면 풀 리퀘스트에 대한 커밋이 기본 브랜치에 대해 빌드 또는 테스트 실패를 일으키는 시점을 확인할 수 있습니다. 이 접근 방식은 코드를 항상 정상 상태로 유지하는 데 도움이 될 수 있습니다.

GitHub Actions에서 호스팅하는 macOS 러너에서 사용할 수 있는 Xamarin SDK 버전의 전체 목록은 [GitHub Actions Runner Images 리포지토리](https://github.com/actions/runner-images/tree/main/images/macos)에서 사용하려는 macOS 버전의 README 파일을 참고하세요.

## 사전 요구 사항

Xamarin, .NET Core SDK, YAML, 워크플로 구성 옵션, 워크플로 파일을 만드는 방법을 기본적으로 이해하고 있는 것이 좋습니다. 자세한 내용은 다음을 참고하세요.

- [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md)
- [Getting started with .NET](https://dotnet.microsoft.com/learn)
- [Learn Xamarin](https://dotnet.microsoft.com/learn/xamarin)

## Xamarin.iOS 앱 빌드하기

아래 예는 기본 Xamarin SDK 버전을 변경하고 Xamarin.iOS 애플리케이션을 빌드하는 방법을 보여 줍니다.

```yaml
name: Build Xamarin.iOS app

on: [push]

jobs:
  build:

    runs-on: macos-latest

    steps:
    - uses: actions/checkout@v6
    - name: Set default Xamarin SDK versions
      run: |
        $VM_ASSETS/select-xamarin-sdk-v2.sh --mono=6.12 --ios=14.10

    - name: Set default Xcode 12.3
      run: |
        XCODE_ROOT=/Applications/Xcode_12.3.0.app
        echo "MD_APPLE_SDK_ROOT=$XCODE_ROOT" >> $GITHUB_ENV
        sudo xcode-select -s $XCODE_ROOT

    - name: Setup .NET Core SDK 5.0.x
      uses: actions/setup-dotnet@v4
      with:
        dotnet-version: '5.0.x'

    - name: Install dependencies
      run: nuget restore <sln_file_path>

    - name: Build
      run: msbuild <csproj_file_path> /p:Configuration=Debug /p:Platform=iPhoneSimulator /t:Rebuild
```

## Xamarin.Android 앱 빌드하기

아래 예는 기본 Xamarin SDK 버전을 변경하고 Xamarin.Android 애플리케이션을 빌드하는 방법을 보여 줍니다.

```yaml
name: Build Xamarin.Android app

on: [push]

jobs:
  build:

    runs-on: macos-latest

    steps:
    - uses: actions/checkout@v6
    - name: Set default Xamarin SDK versions
      run: |
        $VM_ASSETS/select-xamarin-sdk-v2.sh --mono=6.10 --android=10.2

    - name: Setup .NET Core SDK 5.0.x
      uses: actions/setup-dotnet@v4
      with:
        dotnet-version: '5.0.x'

    - name: Install dependencies
      run: nuget restore <sln_file_path>

    - name: Build
      run: msbuild <csproj_file_path> /t:PackageForAndroid /p:Configuration=Debug
```

## .NET 버전 지정하기

GitHub 호스팅 러너에 미리 설치된 .NET Core SDK 버전을 사용하려면 `setup-dotnet` 액션을 사용하세요. 이 액션은 각 러너의 도구 캐시에서 특정 버전의 .NET을 찾아 필요한 바이너리를 `PATH`에 추가합니다. 이러한 변경은 작업의 나머지 기간 동안 유지됩니다.

`setup-dotnet` 액션은 여러 러너와 여러 .NET 버전에서 일관된 동작을 보장하므로 GitHub Actions에서 .NET을 사용하는 권장 방법입니다. 자체 호스팅 러너를 사용하는 경우 .NET을 설치하고 `PATH`에 추가해야 합니다. 자세한 내용은 [`setup-dotnet`](https://github.com/marketplace/actions/setup-net-core-sdk) 액션을 참고하세요.
