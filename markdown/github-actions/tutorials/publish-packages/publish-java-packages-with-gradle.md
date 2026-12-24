<!-- 원문: https://docs.github.com/en/actions/tutorials/publish-packages/publish-java-packages-with-gradle | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Gradle로 Java 패키지 게시하기

이 튜토리얼에서는 지속적 통합(CI) 워크플로의 일부로 Gradle을 사용해 Java 패키지를 레지스트리에 게시하는 방법을 알아봅니다.

## 소개

이 가이드에서는 Java 패키지를 GitHub Packages와 Maven Central Repository에 게시하는 워크플로를 만드는 방법을 보여 줍니다. 단일 워크플로로 단일 리포지토리 또는 여러 리포지토리에 패키지를 게시할 수 있습니다.

!!! warning "Warning"

    이 가이드에서 사용하는 예는 레거시 OSSRH 서비스를 기준으로 합니다. Maven Central Repository 문서의 [Publishing](https://central.sonatype.org/faq/what-is-different-between-central-portal-and-legacy-ossrh/#publishing)을 참고하세요.

## 사전 요구 사항

워크플로 파일과 구성 옵션을 기본적으로 이해하고 있는 것이 좋습니다. 자세한 내용은 [워크플로 작성하기](../../how-tos/write-workflows/index.md)를 참고하세요.

Gradle을 사용하는 Java 프로젝트의 CI 워크플로를 만드는 방법에 대한 자세한 내용은 [Gradle로 Java 빌드와 테스트](../build-and-test-code/java-with-gradle.md)를 참고하세요.

다음 항목도 기본적으로 이해하고 있으면 도움이 될 수 있습니다.

- [Apache Maven 레지스트리 사용하기](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-apache-maven-registry)
- [변수에 정보 저장하기](../../how-tos/write-workflows/choose-what-workflows-do/use-variables.md)
- [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)
- [워크플로에서 GITHUB_TOKEN으로 인증하기](../authenticate-with-github_token.md)

## 패키지 구성 정보

*build.gradle* 파일의 `MavenPublication` 섹션에 있는 `groupId`와 `artifactId` 필드는 레지스트리에서 패키지를 레지스트리에 연결하는 데 사용하는 패키지의 고유 식별자를 만듭니다. 이는 Maven *pom.xml* 파일의 `groupId` 및 `artifactId` 필드와 비슷합니다. 자세한 내용은 Gradle 문서의 [Maven Publish Plugin](https://docs.gradle.org/current/userguide/publishing_maven.html)을 참고하세요.

*build.gradle* 파일에는 Gradle이 패키지를 게시할 배포 관리 리포지토리에 대한 구성도 포함됩니다. 각 리포지토리에는 이름, 배포 URL, 인증을 위한 자격 증명이 있어야 합니다.

## Maven Central Repository에 패키지 게시하기

새 릴리스를 만들 때마다 워크플로를 트리거해 패키지를 게시할 수 있습니다. 아래 예의 워크플로는 `release` 이벤트가 `created` 유형으로 트리거될 때 실행됩니다. CI 테스트가 통과하면 워크플로가 패키지를 Maven Central Repository에 게시합니다. `release` 이벤트에 대한 자세한 내용은 [워크플로를 트리거하는 이벤트](../../reference/workflows-and-actions/events-that-trigger-workflows.md#release)를 참고하세요.

*build.gradle* 파일의 publishing 블록에 패키지 리포지토리를 가리키는 새 Maven 리포지토리를 정의할 수 있습니다. 예를 들어 OSSRH 호스팅 프로젝트를 통해 Maven Central Repository에 배포하는 경우 *build.gradle*에 이름이 `"OSSRH"`인 리포지토리를 지정할 수 있습니다.

```groovy
plugins {
  ...
  id 'maven-publish'
}

publishing {
  ...

  repositories {
    maven {
      name = "OSSRH"
      url = "https://oss.sonatype.org/service/local/staging/deploy/maven2/"
      credentials {
        username = System.getenv("MAVEN_USERNAME")
        password = System.getenv("MAVEN_PASSWORD")
      }
    }
  }
}
```

이 구성을 사용하면 `gradle publish` 명령을 실행해 패키지를 Maven Central Repository에 게시하는 워크플로를 만들 수 있습니다. 배포 단계에서는 Maven 리포지토리에 인증하는 데 사용하는 사용자 이름과 비밀번호 또는 토큰에 대한 환경 변수를 설정해야 합니다. 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

```yaml

# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

# GitHub recommends pinning actions to a commit SHA.
# To get a newer version, you will need to update the SHA.
# You can also reference a tag or branch, but the action may change without warning.

name: Publish package to the Maven Central Repository
on:
  release:
    types: [created]
jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - name: Set up Java
        uses: actions/setup-java@v4
        with:
          java-version: '11'
          distribution: 'temurin'

      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@017a9effdb900e5b5b2fddfb590a105619dca3c3 # v4.4.2

      - name: Publish package
        run: ./gradlew publish
        env:
          MAVEN_USERNAME: ${{ secrets.OSSRH_USERNAME }}
          MAVEN_PASSWORD: ${{ secrets.OSSRH_TOKEN }}
```

이 워크플로는 다음 단계를 수행합니다.

1. 프로젝트 리포지토리의 사본을 체크아웃합니다.
1. Java JDK를 설정합니다.
1. Gradle 환경을 설정합니다. [`gradle/actions/setup-gradle`](https://github.com/gradle/actions) 액션은 워크플로 실행 간의 상태 캐싱을 처리하고 모든 Gradle 실행에 대한 자세한 요약을 제공합니다.
1. Gradle `publish` 태스크를 실행해 `OSSRH` Maven 리포지토리에 게시합니다. `MAVEN_USERNAME` 환경 변수는 `OSSRH_USERNAME` 시크릿의 내용으로 설정되고, `MAVEN_PASSWORD` 환경 변수는 `OSSRH_TOKEN` 시크릿의 내용으로 설정됩니다.

    워크플로에서 시크릿을 사용하는 방법에 대한 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

## GitHub Packages에 패키지 게시하기

새 릴리스를 만들 때마다 워크플로를 트리거해 패키지를 게시할 수 있습니다. 아래 예의 워크플로는 `release` 이벤트가 `created` 유형으로 트리거될 때 실행됩니다. CI 테스트가 통과하면 워크플로가 패키지를 GitHub Packages에 게시합니다. `release` 이벤트에 대한 자세한 내용은 [워크플로를 트리거하는 이벤트](../../reference/workflows-and-actions/events-that-trigger-workflows.md#release)를 참고하세요.

*build.gradle*의 publishing 블록에 GitHub Packages를 가리키는 새 Maven 리포지토리를 정의할 수 있습니다. 이 리포지토리 구성에서는 CI 워크플로 실행에 설정된 환경 변수를 활용할 수도 있습니다. `GITHUB_ACTOR` 환경 변수를 사용자 이름으로 사용하고, `GITHUB_TOKEN` 환경 변수를 `GITHUB_TOKEN` 시크릿으로 설정할 수 있습니다.

`GITHUB_TOKEN` 시크릿은 워크플로의 작업이 시작될 때마다 리포지토리에 대한 액세스 토큰으로 설정됩니다. 워크플로 파일에서 이 액세스 토큰의 권한을 설정해 `contents` 권한에 대해서는 읽기 권한을, `packages` 권한에 대해서는 쓰기 권한을 부여해야 합니다. 자세한 내용은 [워크플로에서 GITHUB_TOKEN으로 인증하기](../authenticate-with-github_token.md)를 참고하세요.

예를 들어 조직의 이름이 "octocat"이고 리포지토리의 이름이 "hello-world"인 경우 *build.gradle*의 GitHub Packages 구성은 아래 예와 비슷합니다.

```groovy
plugins {
  ...
  id 'maven-publish'
}

publishing {
  ...

  repositories {
    maven {
      name = "GitHubPackages"
      url = "https://maven.pkg.github.com/octocat/hello-world"
      credentials {
        username = System.getenv("GITHUB_ACTOR")
        password = System.getenv("GITHUB_TOKEN")
      }
    }
  }
}
```

이 구성을 사용하면 `gradle publish` 명령을 실행해 패키지를 GitHub Packages에 게시하는 워크플로를 만들 수 있습니다.

```yaml

# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

# GitHub recommends pinning actions to a commit SHA.
# To get a newer version, you will need to update the SHA.
# You can also reference a tag or branch, but the action may change without warning.

name: Publish package to GitHub Packages
on:
  release:
    types: [created]
jobs:
  publish:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-java@v4
        with:
          java-version: '11'
          distribution: 'temurin'
      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@017a9effdb900e5b5b2fddfb590a105619dca3c3 # v4.4.2

      - name: Publish package
        run: ./gradlew publish
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

이 워크플로는 다음 단계를 수행합니다.

1. 프로젝트 리포지토리의 사본을 체크아웃합니다.
1. Java JDK를 설정합니다.
1. Gradle 환경을 설정합니다. [`gradle/actions/setup-gradle`](https://github.com/gradle/actions) 액션은 워크플로 실행 간의 상태 캐싱을 처리하고 모든 Gradle 실행에 대한 자세한 요약을 제공합니다.
1. Gradle `publish` 태스크를 실행해 GitHub Packages에 게시합니다. `GITHUB_TOKEN` 환경 변수는 `GITHUB_TOKEN` 시크릿의 내용으로 설정됩니다. `permissions` 키는 `GITHUB_TOKEN` 시크릿이 허용하는 접근 권한을 지정합니다.

    워크플로에서 시크릿을 사용하는 방법에 대한 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

## Maven Central Repository와 GitHub Packages에 패키지 게시하기

*build.gradle* 파일에 각각을 구성하면 Maven Central Repository와 GitHub Packages 모두에 패키지를 게시할 수 있습니다.

*build.gradle* 파일에 GitHub 리포지토리와 Maven Central Repository 공급자 모두에 대한 리포지토리가 포함되어 있는지 확인하세요.

예를 들어 OSSRH 호스팅 프로젝트를 통해 Central Repository에 배포하는 경우 `name`이 `OSSRH`로 설정된 배포 관리 리포지토리에 이를 지정할 수 있습니다. GitHub Packages에 배포하는 경우 `name`이 `GitHubPackages`로 설정된 배포 관리 리포지토리에 이를 지정할 수 있습니다.

조직의 이름이 "octocat"이고 리포지토리의 이름이 "hello-world"인 경우 *build.gradle*의 구성은 아래 예와 비슷합니다.

```groovy
plugins {
  ...
  id 'maven-publish'
}

publishing {
  ...

  repositories {
    maven {
      name = "OSSRH"
      url = "https://oss.sonatype.org/service/local/staging/deploy/maven2/"
      credentials {
        username = System.getenv("MAVEN_USERNAME")
        password = System.getenv("MAVEN_PASSWORD")
      }
    }
    maven {
      name = "GitHubPackages"
      url = "https://maven.pkg.github.com/octocat/hello-world"
      credentials {
        username = System.getenv("GITHUB_ACTOR")
        password = System.getenv("GITHUB_TOKEN")
      }
    }
  }
}
```

이 구성을 사용하면 `gradle publish` 명령을 실행해 패키지를 Maven Central Repository와 GitHub Packages 모두에 게시하는 워크플로를 만들 수 있습니다.

```yaml

# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

# GitHub recommends pinning actions to a commit SHA.
# To get a newer version, you will need to update the SHA.
# You can also reference a tag or branch, but the action may change without warning.

name: Publish package to the Maven Central Repository and GitHub Packages
on:
  release:
    types: [created]
jobs:
  publish:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v6
      - name: Set up Java
        uses: actions/setup-java@v4
        with:
          java-version: '11'
          distribution: 'temurin'
      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@017a9effdb900e5b5b2fddfb590a105619dca3c3 # v4.4.2

      - name: Publish package
        run: ./gradlew publish
        env: 
          MAVEN_USERNAME: ${{ secrets.OSSRH_USERNAME }}
          MAVEN_PASSWORD: ${{ secrets.OSSRH_TOKEN }}
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

이 워크플로는 다음 단계를 수행합니다.

1. 프로젝트 리포지토리의 사본을 체크아웃합니다.
1. Java JDK를 설정합니다.
1. Gradle 환경을 설정합니다. [`gradle/actions/setup-gradle`](https://github.com/gradle/actions) 액션은 워크플로 실행 간의 상태 캐싱을 처리하고 모든 Gradle 실행에 대한 자세한 요약을 제공합니다.
1. Gradle `publish` 태스크를 실행해 `OSSRH` Maven 리포지토리와 GitHub Packages에 게시합니다. `MAVEN_USERNAME` 환경 변수는 `OSSRH_USERNAME` 시크릿의 내용으로 설정되고, `MAVEN_PASSWORD` 환경 변수는 `OSSRH_TOKEN` 시크릿의 내용으로 설정됩니다. `GITHUB_TOKEN` 환경 변수는 `GITHUB_TOKEN` 시크릿의 내용으로 설정됩니다. `permissions` 키는 `GITHUB_TOKEN` 시크릿이 허용하는 접근 권한을 지정합니다.

    워크플로에서 시크릿을 사용하는 방법에 대한 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.
