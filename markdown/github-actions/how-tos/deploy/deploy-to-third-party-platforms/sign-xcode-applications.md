<!-- 원문: https://docs.github.com/en/actions/how-tos/deploy/deploy-to-third-party-platforms/sign-xcode-applications | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Xcode 개발용 Apple 인증서를 macOS 러너에 설치하기

GitHub Actions 러너에 Apple 코드 서명 인증서를 설치해 지속적 통합(CI) 워크플로에서 Xcode 앱에 서명하는 방법을 알아보세요.

## 사전 요구 사항

YAML과 GitHub Actions의 구문에 익숙해야 합니다. 자세한 내용은 다음을 참고하세요.

- [워크플로 작성하기](../../write-workflows/index.md)
- [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md)

Xcode 앱 빌드와 서명을 이해하고 있어야 합니다. 자세한 내용은 [Apple 개발자 문서](https://developer.apple.com/documentation/)를 참고하세요.

## 인증서와 프로비저닝 프로필의 시크릿 만들기

서명 과정에는 인증서와 프로비저닝 프로필을 저장하고, 러너로 전송하고, 러너의 키체인으로 가져오고, 빌드에서 사용하는 작업이 포함됩니다.

러너에서 인증서와 프로비저닝 프로필을 사용하려면 GitHub 시크릿을 사용할 것을 강력히 권장합니다. 시크릿을 만들고 워크플로에서 사용하는 방법에 대한 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

리포지토리나 조직에서 다음 항목에 대한 시크릿을 만드세요.

- Apple 서명 인증서

    - `p12` 인증서 파일입니다. Xcode에서 서명 인증서를 내보내는 방법에 대한 자세한 내용은 [Xcode 문서](https://help.apple.com/xcode/mac/current/#/dev154b28f09)를 참고하세요.

    - 인증서를 시크릿으로 저장할 때 Base64로 변환해야 합니다. 이 예제에서 시크릿의 이름은 `BUILD_CERTIFICATE_BASE64`입니다.

    - 다음 명령을 사용해 인증서를 Base64로 변환하고 클립보드에 복사합니다.

        ```shell
        base64 -i BUILD_CERTIFICATE.p12 | pbcopy
        ```

- Apple 서명 인증서의 비밀번호

    - 이 예제에서 시크릿의 이름은 `P12_PASSWORD`입니다.

- Apple 프로비저닝 프로필

    - Xcode에서 프로비저닝 프로필을 내보내는 방법에 대한 자세한 내용은 [Xcode 문서](https://help.apple.com/xcode/mac/current/#/deva899b4fe5)를 참고하세요.

    - 프로비저닝 프로필을 시크릿으로 저장할 때 Base64로 변환해야 합니다. 이 예제에서 시크릿의 이름은 `BUILD_PROVISION_PROFILE_BASE64`입니다.

    - 다음 명령을 사용해 프로비저닝 프로필을 Base64로 변환하고 클립보드에 복사합니다.

        ```shell
        base64 -i PROVISIONING_PROFILE.mobileprovision | pbcopy
        ```

- 키체인 비밀번호

    - 러너에 새 키체인이 만들어지므로 새 키체인의 비밀번호는 임의의 새 문자열이면 됩니다. 이 예제에서 시크릿의 이름은 `KEYCHAIN_PASSWORD`입니다.

## 워크플로에 단계 추가하기

이 예제 워크플로에는 GitHub 시크릿에서 Apple 인증서와 프로비저닝 프로필을 가져와 러너에 설치하는 단계가 포함되어 있습니다.

```yaml
name: App build
on: push

jobs:
  build_with_signing:
    runs-on: macos-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v6
      - name: Install the Apple certificate and provisioning profile
        env:
          BUILD_CERTIFICATE_BASE64: ${{ secrets.BUILD_CERTIFICATE_BASE64 }}
          P12_PASSWORD: ${{ secrets.P12_PASSWORD }}
          BUILD_PROVISION_PROFILE_BASE64: ${{ secrets.BUILD_PROVISION_PROFILE_BASE64 }}
          KEYCHAIN_PASSWORD: ${{ secrets.KEYCHAIN_PASSWORD }}
        run: |
          # create variables
          CERTIFICATE_PATH=$RUNNER_TEMP/build_certificate.p12
          PP_PATH=$RUNNER_TEMP/build_pp.mobileprovision
          KEYCHAIN_PATH=$RUNNER_TEMP/app-signing.keychain-db

          # import certificate and provisioning profile from secrets
          echo -n "$BUILD_CERTIFICATE_BASE64" | base64 --decode -o $CERTIFICATE_PATH
          echo -n "$BUILD_PROVISION_PROFILE_BASE64" | base64 --decode -o $PP_PATH

          # create temporary keychain
          security create-keychain -p "$KEYCHAIN_PASSWORD" $KEYCHAIN_PATH
          security set-keychain-settings -lut 21600 $KEYCHAIN_PATH
          security unlock-keychain -p "$KEYCHAIN_PASSWORD" $KEYCHAIN_PATH

          # import certificate to keychain
          security import $CERTIFICATE_PATH -P "$P12_PASSWORD" -A -t cert -f pkcs12 -k $KEYCHAIN_PATH
          security set-key-partition-list -S apple-tool:,apple: -k "$KEYCHAIN_PASSWORD" $KEYCHAIN_PATH
          security list-keychain -d user -s $KEYCHAIN_PATH

          # apply provisioning profile
          mkdir -p ~/Library/MobileDevice/Provisioning\ Profiles
          cp $PP_PATH ~/Library/MobileDevice/Provisioning\ Profiles
      - name: Build app
          # ...
```

!!! note "Note"

    iOS 빌드 대상의 경우 프로비저닝 프로필의 확장자는 `.mobileprovision`이어야 합니다. macOS 빌드 대상의 경우 확장자는 `.provisionprofile`이어야 합니다. 위의 예제 워크플로는 대상 플랫폼에 맞게 업데이트해야 합니다.

## 자체 호스팅 러너에서 필요한 정리

GitHub 호스팅 러너는 작업 실행이 끝나면 자동으로 제거되는 격리된 가상 머신입니다. 즉, 작업 중에 러너에서 사용한 인증서와 프로비저닝 프로필은 작업이 완료되면 러너와 함께 제거됩니다.

자체 호스팅 러너에서는 작업 실행이 끝날 때 `$RUNNER_TEMP` 디렉터리가 정리되지만, 키체인과 프로비저닝 프로필은 러너에 계속 남아 있을 수 있습니다.

자체 호스팅 러너를 사용하는 경우, 작업이 끝날 때 이러한 민감한 파일이 삭제되도록 워크플로에 마지막 단계를 추가해야 합니다. 아래에 표시된 워크플로 단계는 이를 수행하는 방법의 예입니다.

```yaml
- name: Clean up keychain and provisioning profile
  if: ${{ always() }}
  run: |
    security delete-keychain $RUNNER_TEMP/app-signing.keychain-db
    rm ~/Library/MobileDevice/Provisioning\ Profiles/build_pp.mobileprovision
```
