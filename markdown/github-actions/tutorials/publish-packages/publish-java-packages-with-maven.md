<!-- 원문: https://docs.github.com/en/actions/tutorials/publish-packages/publish-java-packages-with-maven | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Maven으로 Java 패키지 게시하기

이 튜토리얼에서는 지속적 통합(CI) 워크플로의 일부로 Maven을 사용해 Java 패키지를 레지스트리에 게시하는 방법을 알아봅니다.

## 소개

이 가이드에서는 Java 패키지를 GitHub Packages와 Maven Central Repository에 게시하는 워크플로를 만드는 방법을 보여 줍니다. 단일 워크플로로 단일 리포지토리 또는 여러 리포지토리에 패키지를 게시할 수 있습니다.

!!! warning "Warning"

    이 가이드에서 사용하는 예는 레거시 OSSRH 서비스를 기준으로 합니다. Maven Central Repository 문서의 [Publishing](https://central.sonatype.org/faq/what-is-different-between-central-portal-and-legacy-ossrh/#publishing)을 참고하세요.

## 사전 요구 사항

워크플로 파일과 구성 옵션을 기본적으로 이해하고 있는 것이 좋습니다. 자세한 내용은 [워크플로 작성하기](../../how-tos/write-workflows/index.md)를 참고하세요.

Maven을 사용하는 Java 프로젝트의 CI 워크플로를 만드는 방법에 대한 자세한 내용은 [Maven으로 Java 빌드와 테스트](../build-and-test-code/java-with-maven.md)를 참고하세요.

다음 항목도 기본적으로 이해하고 있으면 도움이 될 수 있습니다.

- [Apache Maven 레지스트리 사용하기](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-apache-maven-registry)
- [변수에 정보 저장하기](../../how-tos/write-workflows/choose-what-workflows-do/use-variables.md)
- [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)
- [워크플로에서 GITHUB_TOKEN으로 인증하기](../authenticate-with-github_token.md)

## 패키지 구성 정보

*pom.xml* 파일의 `groupId`와 `artifactId` 필드는 레지스트리에서 패키지를 레지스트리에 연결하는 데 사용하는 패키지의 고유 식별자를 만듭니다. 자세한 내용은 Apache Maven 문서의 [Guide to uploading artifacts to the Central Repository](https://maven.apache.org/repository/guide-central-repository-upload.html)를 참고하세요.

!!! warning "Warning"

    Apache Maven 패키지는 명명 규칙을 따라야 하므로 `artifactId` 필드에는 소문자, 숫자 또는 하이픈만 포함되어야 합니다. 자세한 내용은 maven.apache.org 문서의 [Naming convention of Maven coordinates](https://maven.apache.org/guides/mini/guide-naming-conventions.html)를 참고하세요. 아티팩트 이름에 대문자를 사용하면 *422 Unprocessable Entity* 응답을 받게 됩니다.

*pom.xml* 파일에는 Maven이 패키지를 배포할 배포 관리 리포지토리에 대한 구성도 포함됩니다. 각 리포지토리에는 이름과 배포 URL이 있어야 합니다. 이러한 리포지토리에 대한 인증은 Maven을 실행하는 사용자의 홈 디렉터리에 있는 *.m2/settings.xml* 파일에서 구성할 수 있습니다.

`setup-java` 액션을 사용해 배포 리포지토리와 해당 리포지토리에 대한 인증을 구성할 수 있습니다. 자세한 내용은 [`setup-java`](https://github.com/actions/setup-java)를 참고하세요.

## Maven Central Repository에 패키지 게시하기

새 릴리스를 만들 때마다 워크플로를 트리거해 패키지를 게시할 수 있습니다. 아래 예의 워크플로는 `release` 이벤트가 `created` 유형으로 트리거될 때 실행됩니다. CI 테스트가 통과하면 워크플로가 패키지를 Maven Central Repository에 게시합니다. `release` 이벤트에 대한 자세한 내용은 [워크플로를 트리거하는 이벤트](../../reference/workflows-and-actions/events-that-trigger-workflows.md#release)를 참고하세요.

이 워크플로에서는 `setup-java` 액션을 사용할 수 있습니다. 이 액션은 지정된 버전의 JDK를 `PATH`에 설치할 뿐만 아니라 패키지를 게시하기 위한 Maven *settings.xml*도 구성합니다. 기본적으로 설정 파일은 GitHub Packages에 맞게 구성되지만 Maven Central Repository 같은 다른 패키지 레지스트리에 배포하도록 구성할 수도 있습니다. *pom.xml*에 이미 배포 관리 리포지토리가 구성되어 있으면 `setup-java` 액션을 호출할 때 해당 `id`를 지정할 수 있습니다.

예를 들어 OSSRH 호스팅 프로젝트를 통해 Maven Central Repository에 배포하는 경우 *pom.xml*에 `id`가 `ossrh`인 배포 관리 리포지토리를 지정할 수 있습니다.

```xml
<project ...>
  ...
  <distributionManagement>
    <repository>
      <id>ossrh</id>
      <name>Central Repository OSSRH</name>
      <url>https://oss.sonatype.org/service/local/staging/deploy/maven2/</url>
    </repository>
  </distributionManagement>
</project>
```

이 구성을 사용하면 `setup-java` 액션에 리포지토리 관리 `id`를 지정해 패키지를 Maven Central Repository에 게시하는 워크플로를 만들 수 있습니다. 리포지토리에 인증하기 위한 사용자 이름과 비밀번호가 포함된 환경 변수도 제공해야 합니다.

배포 단계에서는 환경 변수를 리포지토리에 인증하는 사용자 이름과, 인증에 사용할 비밀번호나 토큰으로 구성한 시크릿으로 설정해야 합니다. 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

```yaml
name: Publish package to the Maven Central Repository
on:
  release:
    types: [created]
jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - name: Set up Maven Central Repository
        uses: actions/setup-java@v4
        with:
          java-version: '11'
          distribution: 'temurin'
          server-id: ossrh
          server-username: MAVEN_USERNAME
          server-password: MAVEN_PASSWORD
      - name: Publish package
        run: mvn --batch-mode deploy
        env:
          MAVEN_USERNAME: ${{ secrets.OSSRH_USERNAME }}
          MAVEN_PASSWORD: ${{ secrets.OSSRH_TOKEN }}
```

이 워크플로는 다음 단계를 수행합니다.

1. 프로젝트 리포지토리의 사본을 체크아웃합니다.
1. Java JDK를 설정하고, `MAVEN_USERNAME`과 `MAVEN_PASSWORD` 환경 변수를 사용해 `ossrh` 리포지토리에 대한 인증을 추가하도록 Maven *settings.xml* 파일도 구성합니다.
1. `mvn --batch-mode deploy` 명령을 실행해 `ossrh` 리포지토리에 게시합니다. `MAVEN_USERNAME` 환경 변수는 `OSSRH_USERNAME` 시크릿의 내용으로 설정되고, `MAVEN_PASSWORD` 환경 변수는 `OSSRH_TOKEN` 시크릿의 내용으로 설정됩니다.

    워크플로에서 시크릿을 사용하는 방법에 대한 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

## GitHub Packages에 패키지 게시하기

새 릴리스를 만들 때마다 워크플로를 트리거해 패키지를 게시할 수 있습니다. 아래 예의 워크플로는 `release` 이벤트가 `created` 유형으로 트리거될 때 실행됩니다. CI 테스트가 통과하면 워크플로가 패키지를 GitHub Packages에 게시합니다. `release` 이벤트에 대한 자세한 내용은 [워크플로를 트리거하는 이벤트](../../reference/workflows-and-actions/events-that-trigger-workflows.md#release)를 참고하세요.

이 워크플로에서는 `setup-java` 액션을 사용할 수 있습니다. 이 액션은 지정된 버전의 JDK를 `PATH`에 설치하고, 패키지를 GitHub Packages에 게시하기 위한 Maven *settings.xml*도 설정합니다. 생성된 *settings.xml*은 `GITHUB_ACTOR` 환경 변수를 사용자 이름으로, `GITHUB_TOKEN` 환경 변수를 비밀번호로 사용해 `id`가 `github`인 서버에 대한 인증을 정의합니다. `GITHUB_TOKEN` 환경 변수에는 특수한 `GITHUB_TOKEN` 시크릿의 값이 할당됩니다.

`GITHUB_TOKEN` 시크릿은 워크플로의 작업이 시작될 때마다 리포지토리에 대한 액세스 토큰으로 설정됩니다. 워크플로 파일에서 이 액세스 토큰의 권한을 설정해 `contents` 권한에 대해서는 읽기 권한을, `packages` 권한에 대해서는 쓰기 권한을 부여해야 합니다. 자세한 내용은 [워크플로에서 GITHUB_TOKEN으로 인증하기](../authenticate-with-github_token.md)를 참고하세요.

Maven 기반 프로젝트의 경우 *pom.xml* 파일에 GitHub Packages 엔드포인트를 가리키는 `id`가 `github`인 배포 리포지토리를 만들어 이러한 설정을 활용할 수 있습니다.

예를 들어 조직의 이름이 "octocat"이고 리포지토리의 이름이 "hello-world"인 경우 *pom.xml*의 GitHub Packages 구성은 아래 예와 비슷합니다.

```xml
<project ...>
  ...
  <distributionManagement>
    <repository>
      <id>github</id>
      <name>GitHub Packages</name>
      <url>https://maven.pkg.github.com/octocat/hello-world</url>
    </repository>
  </distributionManagement>
</project>
```

이 구성을 사용하면 자동으로 생성된 *settings.xml*을 활용해 패키지를 GitHub Packages에 게시하는 워크플로를 만들 수 있습니다.

```yaml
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
      - name: Publish package
        run: mvn --batch-mode deploy
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

이 워크플로는 다음 단계를 수행합니다.

1. 프로젝트 리포지토리의 사본을 체크아웃합니다.
1. Java JDK를 설정하고, `GITHUB_TOKEN` 환경 변수를 사용하도록 `github` Maven 리포지토리에 대한 인증을 추가하기 위해 Maven *settings.xml* 파일도 자동으로 구성합니다.
1. `mvn --batch-mode deploy` 명령을 실행해 GitHub Packages에 게시합니다. `GITHUB_TOKEN` 환경 변수는 `GITHUB_TOKEN` 시크릿의 내용으로 설정됩니다. `permissions` 키는 `GITHUB_TOKEN`에 부여되는 접근 권한을 지정합니다.

    워크플로에서 시크릿을 사용하는 방법에 대한 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

## Maven Central Repository와 GitHub Packages에 패키지 게시하기

각 레지스트리에 대해 `setup-java` 액션을 사용하면 Maven Central Repository와 GitHub Packages 모두에 패키지를 게시할 수 있습니다.

*pom.xml* 파일에 GitHub 리포지토리와 Maven Central Repository 공급자 모두에 대한 배포 관리 리포지토리가 포함되어 있는지 확인하세요. 예를 들어 OSSRH 호스팅 프로젝트를 통해 Central Repository에 배포하는 경우 `id`가 `ossrh`로 설정된 배포 관리 리포지토리에 이를 지정하고, `id`가 `github`로 설정된 배포 관리 리포지토리에 GitHub Packages를 지정할 수 있습니다.

```yaml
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
      - name: Set up Java for publishing to Maven Central Repository
        uses: actions/setup-java@v4
        with:
          java-version: '11'
          distribution: 'temurin'
          server-id: ossrh
          server-username: MAVEN_USERNAME
          server-password: MAVEN_PASSWORD
      - name: Publish to the Maven Central Repository
        run: mvn --batch-mode deploy
        env:
          MAVEN_USERNAME: ${{ secrets.OSSRH_USERNAME }}
          MAVEN_PASSWORD: ${{ secrets.OSSRH_TOKEN }}
      - name: Set up Java for publishing to GitHub Packages
        uses: actions/setup-java@v4
        with:
          java-version: '11'
          distribution: 'temurin'
      - name: Publish to GitHub Packages
        run: mvn --batch-mode deploy
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

이 워크플로는 `setup-java` 액션을 두 번 호출합니다. `setup-java` 액션은 실행될 때마다 패키지 게시를 위한 Maven *settings.xml* 파일을 덮어씁니다. 리포지토리에 대한 인증을 위해 *settings.xml* 파일은 배포 관리 리포지토리 `id`와 사용자 이름 및 비밀번호를 참조합니다.

이 워크플로는 다음 단계를 수행합니다.

1. 프로젝트 리포지토리의 사본을 체크아웃합니다.
1. `setup-java`를 처음으로 호출합니다. 이는 `ossrh` 리포지토리에 대한 Maven *settings.xml* 파일을 구성하고 인증 옵션을 다음 단계에서 정의되는 환경 변수로 설정합니다.
1. `mvn --batch-mode deploy` 명령을 실행해 `ossrh` 리포지토리에 게시합니다. `MAVEN_USERNAME` 환경 변수는 `OSSRH_USERNAME` 시크릿의 내용으로 설정되고, `MAVEN_PASSWORD` 환경 변수는 `OSSRH_TOKEN` 시크릿의 내용으로 설정됩니다.
1. `setup-java`를 두 번째로 호출합니다. 이는 GitHub Packages에 대한 Maven *settings.xml* 파일을 자동으로 구성합니다.
1. `mvn --batch-mode deploy` 명령을 실행해 GitHub Packages에 게시합니다. `GITHUB_TOKEN` 환경 변수는 `GITHUB_TOKEN` 시크릿의 내용으로 설정됩니다. `permissions` 키는 `GITHUB_TOKEN`에 부여되는 접근 권한을 지정합니다.

    워크플로에서 시크릿을 사용하는 방법에 대한 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.
