<!-- 원문: https://opentelemetry.io/docs/platforms/linux/installation/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 설치

오픈텔레메트리 시스템 패키지는 [Open Build Service](https://build.opensuse.org/project/show/home:opentelemetry:stable)에서 빌드되고 서명되며, `packages.opentelemetry.io`에서 Debian과 Ubuntu용 APT 저장소와 RPM 기반 배포판용 YUM 저장소로 제공된다. 이 페이지에서는 저장소를 추가하고 `opentelemetry` 메타패키지를 설치하는 방법을 다룬다. 이 메타패키지는 [OpenTelemetry Injector](https://github.com/open-telemetry/opentelemetry-injector)와 Java, .NET, Node.js, Python용 자동 계측을 함께 가져온다.

## 지원되는 배포판 {#지원되는-배포판}

패키지는 `x86_64`와 `aarch64`에서 다음 배포판을 지원한다.

- Debian 12 이상
- Ubuntu 22.04 이상
- Fedora와 EL 9 이후의 RHEL 호환 배포판(예: RHEL, AlmaLinux, Rocky Linux)

APT와 DNF 모두 저장소 서명을 검증하므로 서명 검사를 비활성화할 필요가 없다.

## Debian {#debian}

서드파티 서명 키를 위한 디렉터리가 아직 없으면 생성한다.

```sh
sudo install -d -m 0755 /etc/apt/keyrings
```

저장소 서명 키를 다운로드한다.

```sh
curl -fsSL https://packages.opentelemetry.io/debian/Release.key |
  sudo tee /etc/apt/keyrings/opentelemetry.asc > /dev/null
```

저장소를 추가한다.

```sh
sudo tee /etc/apt/sources.list.d/opentelemetry.sources > /dev/null <<EOF
Types: deb
URIs: https://packages.opentelemetry.io/debian/
Suites: ./
Signed-By: /etc/apt/keyrings/opentelemetry.asc
EOF
```

패키지 인덱스를 새로 고친다.

```sh
sudo apt update
```

전체 자동 계측 제품군을 설치한다.

```sh
sudo apt install opentelemetry
```

또는 인젝터와 [단일 언어](#install-individual-languages)를 설치한다.

<details>
<summary>Java</summary>

```sh
sudo apt install opentelemetry-injector opentelemetry-java-autoinstrumentation
```

</details>

<details>
<summary>Node.js</summary>

```sh
sudo apt install opentelemetry-injector opentelemetry-nodejs-autoinstrumentation
```

</details>

<details>
<summary>.NET</summary>

```sh
sudo apt install opentelemetry-injector opentelemetry-dotnet-autoinstrumentation
```

</details>

<details>
<summary>Python</summary>

```sh
sudo apt install opentelemetry-injector opentelemetry-python-autoinstrumentation
```

</details>

## Ubuntu {#ubuntu}

서드파티 서명 키를 위한 디렉터리가 아직 없으면 생성한다.

```sh
sudo install -d -m 0755 /etc/apt/keyrings
```

저장소 서명 키를 다운로드한다.

```sh
curl -fsSL https://packages.opentelemetry.io/ubuntu/Release.key |
  sudo tee /etc/apt/keyrings/opentelemetry.asc > /dev/null
```

저장소를 추가한다.

```sh
sudo tee /etc/apt/sources.list.d/opentelemetry.sources > /dev/null <<EOF
Types: deb
URIs: https://packages.opentelemetry.io/ubuntu/
Suites: ./
Signed-By: /etc/apt/keyrings/opentelemetry.asc
EOF
```

패키지 인덱스를 새로 고친다.

```sh
sudo apt update
```

전체 자동 계측 제품군을 설치한다.

```sh
sudo apt install opentelemetry
```

또는 인젝터와 [단일 언어](#install-individual-languages)를 설치한다.

<details>
<summary>Java</summary>

```sh
sudo apt install opentelemetry-injector opentelemetry-java-autoinstrumentation
```

</details>

<details>
<summary>Node.js</summary>

```sh
sudo apt install opentelemetry-injector opentelemetry-nodejs-autoinstrumentation
```

</details>

<details>
<summary>.NET</summary>

```sh
sudo apt install opentelemetry-injector opentelemetry-dotnet-autoinstrumentation
```

</details>

<details>
<summary>Python</summary>

```sh
sudo apt install opentelemetry-injector opentelemetry-python-autoinstrumentation
```

</details>

## Fedora, RHEL 및 파생 배포판 {#yum}

저장소를 추가한다. 저장소 파일은 패키지와 저장소 메타데이터 모두에 대한 서명 검사를 활성화하고, `packages.opentelemetry.io`에서 서명 키를 가져온다.

```sh
sudo curl -fsSL -o /etc/yum.repos.d/opentelemetry.repo \
  https://packages.opentelemetry.io/rpm/opentelemetry.repo
```

전체 자동 계측 제품군을 설치한다.

```sh
sudo dnf install opentelemetry
```

또는 인젝터와 [단일 언어](#install-individual-languages)를 설치한다.

<details>
<summary>Java</summary>

```sh
sudo dnf install opentelemetry-injector opentelemetry-java-autoinstrumentation
```

</details>

<details>
<summary>Node.js</summary>

```sh
sudo dnf install opentelemetry-injector opentelemetry-nodejs-autoinstrumentation
```

</details>

<details>
<summary>.NET</summary>

```sh
sudo dnf install opentelemetry-injector opentelemetry-dotnet-autoinstrumentation
```

</details>

<details>
<summary>Python</summary>

```sh
sudo dnf install opentelemetry-injector opentelemetry-python-autoinstrumentation
```

</details>

!!! note

    EL 9(RHEL 9, AlmaLinux 9, Rocky Linux 9)에서 기본 `python3` 패키지는 Python 3.9이며, Python 자동 계측은 이를 지원하지 않는다. CPython 3.10부터 3.13까지가 필요하다. Python 애플리케이션을 계측하려면 `python3.11`이나 `python3.12`처럼 AppStream에서 제공하는 더 새로운 인터프리터에서 실행한다. [opentelemetry-packaging#217](https://github.com/open-telemetry/opentelemetry-packaging/issues/217)을 참고한다.


## GitHub Pages 저장소에서 마이그레이션 {#github-pages-저장소에서-마이그레이션}

이 페이지의 이전 버전에서는 GitHub Pages에 호스팅된 저장소에서 패키지를 설치했다. 해당 저장소는 삭제되어 더 이상 접근할 수 없다. 이를 추가했다면 위의 저장소로 교체한다.

Debian과 Ubuntu에서는 이전 소스를 제거한 다음 [Debian](#debian) 또는 [Ubuntu](#ubuntu) 단계를 따른다.

```sh
sudo rm /etc/apt/sources.list.d/opentelemetry.list
```

Fedora, RHEL 및 파생 배포판에서는 [저장소 다운로드](#yum)가 이전 `/etc/yum.repos.d/opentelemetry.repo` 파일을 덮어쓰므로 추가 단계가 필요하지 않다.

## 설치 확인 {#설치-확인}

지원되는 언어로 작성된 애플리케이션을 다시 시작하거나 새로 시작하고, 구성된 목적지로 텔레메트리를 방출하는지 확인한다. [목적지를 구성](configuration.md)하기 전까지 텔레메트리는 OTLP를 사용하여 `localhost`의 포트 `4317`(gRPC)과 `4318`(HTTP)로 전송되므로, 데이터를 보려면 그곳에서 수신 대기하는 [컬렉터](../../collector/index.md)나 다른 OTLP 리시버가 필요하다.

## 개별 언어 설치 {#개별-언어-설치}

`opentelemetry` 메타패키지는 인젝터를 지원되는 모든 언어의 자동 계측과 함께 설치한다. 일부만 필요하다면 [Debian](#debian), [Ubuntu](#ubuntu), [Fedora 및 RHEL](#yum) 섹션에 나온 대로 인젝터와 필요한 언어의 패키지를 설치한다.

| 패키지                                     | 내용                                                        |
| ------------------------------------------ | ----------------------------------------------------------- |
| `opentelemetry-injector`                   | 모든 새 프로세스에 에이전트를 로드하는 인젝터               |
| `opentelemetry-java-autoinstrumentation`   | [Java 에이전트](https://opentelemetry.io/docs/zero-code/java/agent/)                |
| `opentelemetry-nodejs-autoinstrumentation` | [Node.js 자동 계측](../../zero-code/js/index.md)                    |
| `opentelemetry-dotnet-autoinstrumentation` | [.NET 자동 계측](../../zero-code/dotnet/index.md)                   |
| `opentelemetry-python-autoinstrumentation` | [Python 자동 계측](../../zero-code/python/index.md)                 |

!!! note

    언어 패키지는 인젝터를 제안(suggest)하기만 한다. `opentelemetry-injector` 없이 언어 패키지를 설치하면 에이전트가 디스크에는 있지만, 이를 애플리케이션에 자동으로 로드하는 것은 없다.


## 특정 버전 설치 {#특정-버전-설치}

위의 명령은 최신 패키지를 설치한다. 테스트한 버전에 맞추거나 회귀를 롤백하려면 특정 버전을 설치하고 업그레이드되지 않도록 유지한다. 예시에서는 Java 에이전트를 사용하며, 명령은 모든 패키지에서 동일하다.

### 버전 읽기 {#버전-읽기}

패키지 버전은 `<component version>-<package release>` 형식이며, 예를 들면 `2.34.0-6.1`이다. 컴포넌트 버전인 `2.34.0`은 패키지가 제공하는 업스트림 에이전트 또는 인젝터의 버전이다. 패키지 릴리스인 `6.1`은 해당 컴포넌트 버전에서 이루어진 패키징 변경 횟수를 나타내므로, 릴리스가 높을수록 같은 에이전트를 더 새로운 패키징으로 제공한다. 같은 컴포넌트 버전의 릴리스가 여러 개 있으면 가장 높은 것을 선택한다.

패키지의 한 릴리스는 일반적으로 Debian, Ubuntu, RPM 저장소에서 같은 버전 문자열을 갖는다. 저장소는 이전 버전을 보관하지만, 프로젝트는 버전을 얼마나 오래 사용할 수 있는지 보장하지 않는다.

### 사용 가능한 버전 나열 {#사용-가능한-버전-나열}

<details>
<summary>Debian 및 Ubuntu</summary>

저장소의 모든 버전을 나열한다.

```sh
apt list --all-versions opentelemetry-java-autoinstrumentation
```

어떤 버전이 설치되어 있고 APT가 어떤 버전을 설치할지도 확인하려면 다음을 사용한다.

```sh
apt-cache policy opentelemetry-java-autoinstrumentation
```

</details>

<details>
<summary>Fedora, RHEL 및 파생 배포판</summary>

저장소의 모든 버전을 나열한다.

```sh
dnf list --showduplicates opentelemetry-java-autoinstrumentation
```

</details>

### 버전 설치 {#버전-설치}

<details>
<summary>Debian 및 Ubuntu</summary>

패키지 이름에 `=`와 버전을 덧붙인다.

```sh
sudo apt install opentelemetry-java-autoinstrumentation=2.34.0-6.1
```

컴포넌트 버전의 가장 높은 패키지 릴리스를 얻으려면 전체 버전 대신 패턴을 사용한다.

```sh
sudo apt install 'opentelemetry-java-autoinstrumentation=2.34.0-*'
```

설치된 버전보다 오래된 버전으로 돌아가려면 `--allow-downgrades`를 추가한다.

```sh
sudo apt install --allow-downgrades opentelemetry-java-autoinstrumentation=2.33.1-6.1
```

</details>

<details>
<summary>Fedora, RHEL 및 파생 배포판</summary>

패키지 이름에 `-`와 버전을 덧붙인다.

```sh
sudo dnf install opentelemetry-java-autoinstrumentation-2.34.0-6.1
```

`opentelemetry-java-autoinstrumentation-2.34.0`처럼 컴포넌트 버전만 지정하면 dnf는 가장 높은 패키지 릴리스를 설치한다. `dnf install`은 요청한 버전이 설치된 버전보다 오래된 경우 다운그레이드도 수행하며, `dnf downgrade`는 같은 작업을 명시적으로 수행한다.

```sh
sudo dnf downgrade opentelemetry-java-autoinstrumentation-2.34.0-2.1
```

</details>

### 버전 유지 {#버전-유지}

설치된 버전은 고정(hold)하지 않는 한 다음 `apt upgrade` 또는 `dnf upgrade` 때 최신 버전으로 교체된다.

<details>
<summary>Debian 및 Ubuntu</summary>

패키지를 고정한다.

```sh
sudo apt-mark hold opentelemetry-java-autoinstrumentation
```

그러면 APT는 업그레이드할 때 해당 패키지를 건너뛴다. 나중에 버전을 변경하려면 먼저 고정을 해제한다.

```sh
sudo apt-mark unhold opentelemetry-java-autoinstrumentation
```

또는 APT 환경설정 핀(preferences pin)을 사용하면 컴포넌트 버전은 유지하면서 더 새로운 패키지 릴리스는 계속 받을 수 있다. `/etc/apt/preferences.d/opentelemetry-java-autoinstrumentation`을 생성한다.

```sh
sudo tee /etc/apt/preferences.d/opentelemetry-java-autoinstrumentation > /dev/null <<EOF
Package: opentelemetry-java-autoinstrumentation
Pin: version 2.34.0-*
Pin-Priority: 1001
EOF
```

우선순위가 1000보다 높으면 APT가 설치된 더 새로운 버전을 핀으로 지정된 버전으로 되돌릴 수도 있다. 그렇게 하려면 `apt upgrade`에 `--allow-downgrades`를 전달한다.

</details>

<details>
<summary>Fedora, RHEL 및 파생 배포판</summary>

`versionlock` 명령은 설치된 버전을 잠근다. 이 명령은 Fedora 41 이상의 dnf5에 내장되어 있다. EL 9에서는 이를 제공하는 플러그인을 설치한다.

```sh
sudo dnf install 'dnf-command(versionlock)'
```

설치된 버전을 잠근다.

```sh
sudo dnf versionlock add opentelemetry-java-autoinstrumentation
```

잠금을 해제한다.

```sh
sudo dnf versionlock delete opentelemetry-java-autoinstrumentation
```

</details>

### 특정 버전과 메타패키지 {#특정-버전과-메타패키지}

`opentelemetry` 메타패키지는 버전을 지정하지 않고 다른 패키지에 의존한다. 이를 설치하면 아직 설치되지 않은 모든 패키지의 최신 버전이 추가되며, 아무것도 고정하지 않는다. 메타패키지와 함께 특정 버전을 사용하려면 개별 패키지를 설치하고 고정한다. 메타패키지는 설치된 버전을 그대로 받아들이고, 업그레이드는 고정된 패키지를 건드리지 않는다.

<details>
<summary>Debian 및 Ubuntu</summary>

메타패키지를 특정 버전과 함께 설치한다.

```sh
sudo apt install opentelemetry opentelemetry-injector=0.11.0-5.1 opentelemetry-java-autoinstrumentation=2.33.1-6.1
```

해당 버전을 고정한다.

```sh
sudo apt-mark hold opentelemetry-injector opentelemetry-java-autoinstrumentation
```

</details>

<details>
<summary>Fedora, RHEL 및 파생 배포판</summary>

특정 버전을 설치한다.

```sh
sudo dnf install opentelemetry-injector-0.12.1-4.1 opentelemetry-java-autoinstrumentation-2.34.0-2.1
```

버전을 잠근다.

```sh
sudo dnf versionlock add opentelemetry-injector opentelemetry-java-autoinstrumentation
```

나머지 패키지의 최신 버전을 추가하는 메타패키지를 설치한다.

```sh
sudo dnf install opentelemetry
```

</details>

## 다음 단계 {#다음-단계}

- [구성](configuration.md): 컬렉터나 백엔드로 텔레메트리를 보낸다.
