<!-- 원문: https://docs.github.com/en/actions/tutorials/build-and-test-code/java-with-maven | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Maven으로 Java 빌드와 테스트

GitHub Actions에서 Maven으로 Java 프로젝트를 빌드하고 테스트하는 지속적 통합(CI) 워크플로를 만드는 방법을 알아보세요.

## 소개

이 가이드에서는 Maven 소프트웨어 프로젝트 관리 도구를 사용해 Java 프로젝트의 지속적 통합(CI)을 수행하는 워크플로를 만드는 방법을 보여 줍니다. 이 워크플로를 만들면 풀 리퀘스트에 대한 커밋이 기본 브랜치에 대해 빌드 또는 테스트 실패를 일으키는 시점을 확인할 수 있습니다. 이 접근 방식은 코드를 항상 정상 상태로 유지하는 데 도움이 될 수 있습니다. CI 워크플로를 확장해 파일을 캐시하고 워크플로 실행의 아티팩트를 업로드할 수 있습니다.

GitHub 호스팅 러너에는 미리 설치된 소프트웨어가 포함된 도구 캐시가 있으며, 여기에는 JDK(Java Development Kit)와 Maven이 포함됩니다. 소프트웨어와 미리 설치된 JDK 및 Maven 버전의 목록은 [GitHub 호스팅 러너](../../concepts/runners/github-hosted-runners.md#preinstalled-software-for-github-owned-images)를 참고하세요.

## 사전 요구 사항

YAML과 GitHub Actions의 구문에 익숙해야 합니다. 자세한 내용은 다음을 참고하세요.

- [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md)
- [워크플로 작성하기](../../how-tos/write-workflows/index.md)

Java와 Maven 프레임워크를 기본적으로 이해하고 있는 것이 좋습니다. 자세한 내용은 Maven 문서의 [Maven Getting Started Guide](https://maven.apache.org/guides/getting-started/index.html)를 참고하세요.

## Maven 워크플로 템플릿 사용하기

빠르게 시작하려면 리포지토리의 `.github/workflows` 디렉터리에 워크플로 템플릿을 추가하세요.

GitHub는 대부분의 Java with Maven 프로젝트에서 작동하는 Maven용 워크플로 템플릿을 제공합니다. 이 가이드의 이후 섹션에서는 이 워크플로 템플릿을 사용자 지정하는 방법의 예를 제공합니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 리포지토리에 이미 워크플로가 있으면 **New workflow**를 클릭합니다.
1. "Choose a workflow" 페이지에 권장 워크플로 템플릿 모음이 표시됩니다. "Java with Maven"을 검색합니다.
1. "Java with Maven" 워크플로에서 **Configure**를 클릭합니다.

1. 워크플로를 필요에 따라 편집합니다. 예를 들어 Java 버전을 변경합니다.
1. **Commit changes**를 클릭합니다.

    `maven.yml` 워크플로 파일이 리포지토리의 `.github/workflows` 디렉터리에 추가됩니다.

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

워크플로 템플릿은 기본적으로 `package` 대상을 실행합니다. 기본 Maven 구성에서 이 명령은 종속성을 다운로드하고, 클래스를 빌드하고, 테스트를 실행하고, 클래스를 배포 가능한 형식(예: JAR 파일)으로 패키징합니다.

프로젝트를 빌드하는 데 다른 명령을 사용하거나 다른 대상을 사용하려면 해당 명령이나 대상을 지정할 수 있습니다. 예를 들어 `pom-ci.xml` 파일에 구성된 `verify` 대상을 실행할 수 있습니다.

```yaml
steps:
  - uses: actions/checkout@v6
  - uses: actions/setup-java@v4
    with:
      java-version: '17'
      distribution: 'temurin'
  - name: Run the Maven verify phase
    run: mvn --batch-mode --update-snapshots verify
```

## 종속성 캐싱하기

종속성을 캐시해 워크플로 실행 속도를 높일 수 있습니다. 실행이 성공하면 로컬 Maven 리포지토리가 캐시에 저장됩니다. 이후 워크플로 실행에서는 캐시가 복원되므로 원격 Maven 리포지토리에서 종속성을 다운로드할 필요가 없습니다. [`setup-java` 액션](https://github.com/marketplace/actions/setup-java-jdk)을 사용해 간단하게 종속성을 캐시하거나, 사용자 지정 및 고급 구성을 위해 [`cache` 액션](https://github.com/actions/cache)을 사용할 수 있습니다.

```yaml
steps:
  - uses: actions/checkout@v6
  - name: Set up JDK 17
    uses: actions/setup-java@v4
    with:
      java-version: '17'
      distribution: 'temurin'
      cache: maven
  - name: Build with Maven
    run: mvn --batch-mode --update-snapshots verify
```

이 워크플로는 러너 홈 디렉터리의 `.m2` 디렉터리에 있는 로컬 Maven 리포지토리의 내용을 저장합니다. 캐시 키는 `pom.xml`의 해시된 내용이므로 `pom.xml`을 변경하면 캐시가 무효화됩니다.

## 워크플로 데이터를 아티팩트로 패키징하기

빌드가 성공하고 테스트가 통과한 후 결과 Java 패키지를 빌드 아티팩트로 업로드할 수 있습니다. 이렇게 하면 빌드된 패키지가 워크플로 실행의 일부로 저장되고 다운로드할 수 있습니다. 아티팩트는 풀 리퀘스트가 병합되기 전에 로컬 환경에서 풀 리퀘스트를 테스트하고 디버그하는 데 도움이 될 수 있습니다. 자세한 내용은 [워크플로 아티팩트로 데이터 저장하고 공유하기](../store-and-share-data.md)를 참고하세요.

Maven은 일반적으로 `target` 디렉터리에 JAR, EAR 또는 WAR 같은 출력 파일을 만듭니다. 이를 아티팩트로 업로드하려면 업로드할 아티팩트가 포함된 새 디렉터리에 복사하면 됩니다. 예를 들어 `staging`이라는 디렉터리를 만들 수 있습니다. 그런 다음 `upload-artifact` 액션을 사용해 해당 디렉터리의 내용을 업로드할 수 있습니다.

```yaml
steps:
  - uses: actions/checkout@v6
  - uses: actions/setup-java@v4
    with:
      java-version: '17'
      distribution: 'temurin'
  - run: mvn --batch-mode --update-snapshots verify
  - run: mkdir staging && cp target/*.jar staging
  - uses: actions/upload-artifact@v4
    with:
      name: Package
      path: staging
```
