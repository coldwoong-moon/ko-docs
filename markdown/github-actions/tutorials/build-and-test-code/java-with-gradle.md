<!-- 원문: https://docs.github.com/en/actions/tutorials/build-and-test-code/java-with-gradle | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Gradle로 Java 빌드와 테스트

GitHub Actions에서 Gradle로 Java 프로젝트를 빌드하고 테스트하는 지속적 통합(CI) 워크플로를 만드는 방법을 알아보세요.

## 소개

이 가이드에서는 Gradle 빌드 시스템을 사용해 Java 프로젝트의 지속적 통합(CI)을 수행하는 워크플로를 만드는 방법을 보여 줍니다. 이 워크플로를 만들면 풀 리퀘스트에 대한 커밋이 기본 브랜치에 대해 빌드 또는 테스트 실패를 일으키는 시점을 확인할 수 있습니다. 이 접근 방식은 코드를 항상 정상 상태로 유지하는 데 도움이 될 수 있습니다. CI 워크플로를 확장해 파일을 캐시하고 워크플로 실행의 아티팩트를 업로드할 수 있습니다.

GitHub 호스팅 러너에는 미리 설치된 소프트웨어가 포함된 도구 캐시가 있으며, 여기에는 JDK(Java Development Kit)와 Gradle이 포함됩니다. 소프트웨어와 미리 설치된 JDK 및 Gradle 버전의 목록은 [GitHub 호스팅 러너](../../concepts/runners/github-hosted-runners.md#preinstalled-software-for-github-owned-images)를 참고하세요.

## 사전 요구 사항

YAML과 GitHub Actions의 구문에 익숙해야 합니다. 자세한 내용은 다음을 참고하세요.

- [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md)
- [워크플로 작성하기](../../how-tos/write-workflows/index.md)

Java와 Gradle 프레임워크를 기본적으로 이해하고 있는 것이 좋습니다. 자세한 내용은 [Gradle User Manual](https://docs.gradle.org/current/userguide/userguide.html)을 참고하세요.

## Gradle 워크플로 템플릿 사용하기

빠르게 시작하려면 리포지토리의 `.github/workflows` 디렉터리에 워크플로 템플릿을 추가하세요.

GitHub는 대부분의 Java with Gradle 프로젝트에서 작동하는 Gradle용 워크플로 템플릿을 제공합니다. 이 가이드의 이후 섹션에서는 이 워크플로 템플릿을 사용자 지정하는 방법의 예를 제공합니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 리포지토리에 이미 워크플로가 있으면 **New workflow**를 클릭합니다.
1. "Choose a workflow" 페이지에 권장 워크플로 템플릿 모음이 표시됩니다. "Java with Gradle"을 검색합니다.
1. "Java with Gradle" 워크플로에서 **Configure**를 클릭합니다.
    이 워크플로는 다음 단계를 수행합니다.

1. 프로젝트 리포지토리의 사본을 체크아웃합니다.
1. Java JDK를 설정합니다.
1. Gradle 환경을 설정합니다. [`gradle/actions/setup-gradle`](https://github.com/gradle/actions) 액션은 워크플로 실행 간의 상태 캐싱을 처리하고 모든 Gradle 실행에 대한 자세한 요약을 제공합니다.
1. "Build with Gradle" 단계는 [Gradle Wrapper](https://docs.gradle.org/current/userguide/gradle_wrapper.html)를 사용해 `build` 태스크를 실행합니다.

1. 워크플로를 필요에 따라 편집합니다. 예를 들어 Java 버전을 변경합니다.

    !!! note "Note"

        - 이 워크플로 템플릿에는 GitHub에서 인증하지 않은 액션이 포함되어 있습니다. 타사에서 제공하는 액션에는 별도의 서비스 약관, 개인정보처리방침, 지원 문서가 적용됩니다.
        - 타사의 액션을 사용하는 경우 커밋 SHA로 지정된 버전을 사용해야 합니다. 액션이 수정되어 최신 버전을 사용하려면 SHA를 업데이트해야 합니다. 태그나 브랜치를 참조해 버전을 지정할 수 있지만 액션이 경고 없이 변경될 수 있습니다. 자세한 내용은 [안전한 사용 레퍼런스](../../reference/security/secure-use.md#using-third-party-actions)를 참고하세요.

1. **Commit changes**를 클릭합니다.

    `gradle.yml` 워크플로 파일이 리포지토리의 `.github/workflows` 디렉터리에 추가됩니다.

### Java 버전 및 아키텍처 지정하기

워크플로 템플릿은 x64 플랫폼용 OpenJDK 8을 포함하도록 `PATH`를 설정합니다. 다른 버전의 Java를 사용하거나 다른 아키텍처(`x64` 또는 `x86`)를 대상으로 하려면 `setup-java` 액션을 사용해 다른 Java 런타임 환경을 선택할 수 있습니다.

예를 들어 x64 플랫폼용으로 Adoptium에서 제공하는 JDK 버전 11을 사용하려면 `setup-java` 액션을 사용하고 `java-version`, `distribution`, `architecture` 매개변수를 `'11'`, `'temurin'`, `x64`로 구성하면 됩니다.

```yaml
steps:
  - uses: actions/checkout@v6
  - name: Set up JDK 11 for x64
    uses: actions/setup-java@v4
    with:
      java-version: '11'
      distribution: 'temurin'
      architecture: x64
```

자세한 내용은 [`setup-java`](https://github.com/actions/setup-java) 액션을 참고하세요.

## 코드 빌드 및 테스트하기

로컬에서 사용하는 것과 같은 명령을 사용해 코드를 빌드하고 테스트할 수 있습니다.

워크플로 템플릿은 기본적으로 `build` 태스크를 실행합니다. 기본 Gradle 구성에서 이 명령은 종속성을 다운로드하고, 클래스를 빌드하고, 테스트를 실행하고, 클래스를 배포 가능한 형식(예: JAR 파일)으로 패키징합니다.

프로젝트를 빌드하는 데 다른 명령을 사용하거나 다른 태스크를 사용하려면 해당 명령이나 태스크를 지정할 수 있습니다. 예를 들어 `ci.gradle` 파일에 구성된 `package` 태스크를 실행할 수 있습니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.
steps:
  - uses: actions/checkout@v6
  - uses: actions/setup-java@v4
    with:
      java-version: '17'
      distribution: 'temurin'

  - name: Setup Gradle
    uses: gradle/actions/setup-gradle@017a9effdb900e5b5b2fddfb590a105619dca3c3 # v4.4.2

  - name: Build with Gradle
    run: ./gradlew -b ci.gradle package
```

## 종속성 캐싱하기

빌드 종속성을 캐시해 워크플로 실행 속도를 높일 수 있습니다. 실행이 성공하면 `gradle/actions/setup-gradle`은 Gradle 사용자 홈 디렉터리의 중요한 부분을 캐시합니다. 이후 작업에서는 캐시가 복원되므로 빌드 스크립트를 다시 컴파일하거나 원격 패키지 리포지토리에서 종속성을 다운로드할 필요가 없습니다.

`gradle/actions/setup-gradle` 액션을 사용하면 기본적으로 캐싱이 활성화됩니다. 자세한 내용은 [`gradle/actions/setup-gradle`](https://github.com/gradle/actions/blob/main/setup-gradle/README.md#caching-build-state-between-jobs)을 참고하세요.

## 워크플로 데이터를 아티팩트로 패키징하기

빌드가 성공하고 테스트가 통과한 후 결과 Java 패키지를 빌드 아티팩트로 업로드할 수 있습니다. 이렇게 하면 빌드된 패키지가 워크플로 실행의 일부로 저장되고 다운로드할 수 있습니다. 아티팩트는 풀 리퀘스트가 병합되기 전에 로컬 환경에서 풀 리퀘스트를 테스트하고 디버그하는 데 도움이 될 수 있습니다. 자세한 내용은 [워크플로 아티팩트로 데이터 저장하고 공유하기](../store-and-share-data.md)를 참고하세요.

Gradle은 일반적으로 `build/libs` 디렉터리에 JAR, EAR 또는 WAR 같은 출력 파일을 만듭니다. `upload-artifact` 액션을 사용해 해당 디렉터리의 내용을 업로드할 수 있습니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.
steps:
  - uses: actions/checkout@v6
  - uses: actions/setup-java@v4
    with:
      java-version: '17'
      distribution: 'temurin'

  - name: Setup Gradle
    uses: gradle/actions/setup-gradle@017a9effdb900e5b5b2fddfb590a105619dca3c3 # v4.4.2

  - name: Build with Gradle
    run: ./gradlew build

  - name: Upload build artifacts
    uses: actions/upload-artifact@v4
    with:
      name: Package
      path: build/libs
```
