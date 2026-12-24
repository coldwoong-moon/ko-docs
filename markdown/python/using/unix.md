<!-- 원문: https://docs.python.org/3.15/using/unix.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 2. 유닉스 플랫폼에서 파이썬 사용하기

## 2.1. 최신 버전의 파이썬 내려받기와 설치

### 2.1.1. 리눅스

파이썬은 대부분 리눅스 배포판에 사전 설치되어 있으며, 다른 모든 곳에서 패키지로 사용할 수 있습니다. 그러나 배포판 패키지에 없는 어떤 기능을 사용하고 싶을 수 있습니다. 소스에서 최신 버전의 파이썬을 컴파일할 수 있습니다.

최신 버전의 파이썬이 미리 설치되어 있지 않고 저장소에도 없으면, 여러분 자신의 배포를 위한 패키지를 만들 수 있습니다. 다음 링크를 살펴보십시오:

더 보기

**<https://www.debian.org/doc/manuals/maint-guide/first.en.html>**
  데비안 사용자용

**<https://en.opensuse.org/Portal:Packaging>**
  OpenSuse 사용자용

**<https://docs.fedoraproject.org/en-US/package-maintainers/Packaging_Tutorial_GNU_Hello/>**
  Fedora 사용자용

**<https://slackbook.org/html/package-management-making-packages.html>**
  Slackware 사용자용

#### 2.1.1.1. IDLE 설치하기

경우에 따라, 파이썬 설치에 IDLE이 포함되어 있지 않을 수 있습니다.

- 데비안과 우분투 사용자용:

  ```sh
  sudo apt update
  sudo apt install idle
  ```
- Fedora, RHEL 및 CentOS 사용자용:

  ```sh
  sudo dnf install python3-idle
  ```
- SUSE 와 OpenSuse 사용자용:

  ```sh
  sudo zypper install python3-idle
  ```
- 알파인 리눅스 사용자용:

  ```sh
  sudo apk add python3-idle
  ```

### 2.1.2. FreeBSD와 OpenBSD

- FreeBSD 사용자, 패키지를 추가하려면 이렇게 하십시오:

  ```sh
  pkg install python3
  ```
- OpenBSD 사용자, 패키지를 추가하려면 이렇게 하십시오:

  ```sh
  pkg_add -r python

  pkg_add ftp://ftp.openbsd.org/pub/OpenBSD/4.2/packages/<insert your architecture here>/python-<version>.tgz
  ```

  예를 들어 i386 사용자는 이렇게 파이썬 2.5.1 버전을 얻습니다:

  ```sh
  pkg_add ftp://ftp.openbsd.org/pub/OpenBSD/4.2/packages/i386/python-2.5.1p2.tgz
  ```

## 2.2. 파이썬 빌드하기

더 보기

CPython에 기여하고 싶으면, 빌드 지침과 환경 설정에 대한 기타 팁이 포함된 [개발자 지침서](https://devguide.python.org/getting-started/setup-building/)를 참조하세요.

CPython을 직접 컴파일하려면, 가장 먼저 [소스](https://www.python.org/downloads/source/)를 구해야 합니다. 최신 릴리스의 소스를 내려받거나 새로운 [클론](https://devguide.python.org/setup/#get-the-source-code)을 받을 수 있습니다. [빌드 요구 사항](configure.md#build-requirements)도 설치해야 합니다.

빌드 프로세스는 일반적으로 다음과 같은 명령으로 구성됩니다

```sh
./configure
make
make install
```

특정 유닉스 플랫폼에 대한 [구성 옵션](configure.md#configure-options)과 주의 사항은 파이썬 소스 트리의 루트에 있는 [README.rst](https://github.com/python/cpython/tree/3.15/README.rst) 파일에 광범위하게 설명되어있습니다.

경고

`make install`은 `python3` 바이너리를 덮어쓰거나 가장 할 수 있습니다. 따라서 `make altinstall`을 `make install` 대신 권장하는데, `exec_prefix/bin/pythonversion` 만 설치하기 때문입니다.

## 2.3. 파이썬 관련 경로와 파일

이는 지역 설치 규칙에 따라 달라질 수 있습니다; [`prefix`](configure.md#cmdoption-prefix) 와 [`exec_prefix`](configure.md#cmdoption-exec-prefix)는 설치에 따라 다르며 GNU 소프트웨어처럼 해석되어야 합니다; 이것들은 같을 수도 있습니다.

예를 들어, 대부분 리눅스 시스템에서, 기본값은 모두 `/usr`입니다.

| 파일/디렉터리 | 의미 |
| --- | --- |
| `exec_prefix/bin/python3` | 인터프리터의 권장 위치. |
| `prefix/lib/pythonversion`, `exec_prefix/lib/pythonversion` | 표준 모듈을 포함하는 디렉터리의 권장 위치. |
| `prefix/include/pythonversion`, `exec_prefix/include/pythonversion` | 파이썬 확장을 개발하고 인터프리터를 내장하는 데 필요한 인클루드 파일을 포함하는 디렉터리의 권장 위치. |

## 2.4. 잡동사니

유닉스에서 파이썬 스크립트를 쉽게 사용하려면, 실행 파일로 만들어야 합니다. 예를 들어, 이렇게

```shell-session
$ chmod +x script
```

그리고, 스크립트의 상단에 적절한 셔뱅(Shebang) 줄을 넣습니다. 좋은 선택은 대개 이렇습니다

```sh
#!/usr/bin/env python3
```

이것은 `PATH` 전체에서 파이썬 인터프리터를 검색합니다. 그러나, 일부 유닉스에는 **env** 명령이 없을 수 있으므로, 인터프리터 경로로 `/usr/bin/python3`를 하드 코딩해야 할 수 있습니다.

파이썬 스크립트에서 셸 명령을 사용하려면, [`subprocess`](../library/subprocess.md#module-subprocess "subprocess: Subprocess management.") 모듈을 보십시오.

## 2.5. 사용자 정의 OpenSSL

1. 공급 업체의 OpenSSL 구성과 시스템 신뢰 저장소를 사용하려면, `/etc`에서 `openssl.cnf` 파일이나 심볼릭 링크가 있는 디렉터리를 찾으세요. 대부분의 배포판에서 이 파일은 `/etc/ssl`이나 `/etc/pki/tls`에 있습니다. 이 디렉터리에는 `cert.pem` 파일 및/또는 `certs` 디렉터리도 있어야 합니다.

   ```shell-session
   $ find /etc/ -name openssl.cnf -printf "%h\n"
   /etc/ssl
   ```
2. OpenSSL을 다운로드, 빌드 및 설치합니다. `install`이 아니라 `install_sw`를 사용해야 합니다. `install_sw` 대상은 `openssl.cnf`를 덮어쓰지 않습니다.

   ```shell-session
   $ curl -O https://www.openssl.org/source/openssl-VERSION.tar.gz
   $ tar xzf openssl-VERSION.tar.gz
   $ pushd openssl-VERSION
   $ ./config \
       --prefix=/usr/local/custom-openssl \
       --libdir=lib \
       --openssldir=/etc/ssl
   $ make -j1 depend
   $ make -j8
   $ make install_sw
   $ popd
   ```
3. 사용자 정의 OpenSSL로 파이썬을 빌드합니다 (configure의 `--with-openssl`과 `--with-openssl-rpath` 옵션을 참조하세요)

   ```shell-session
   $ pushd python-3.x.x
   $ ./configure -C \
       --with-openssl=/usr/local/custom-openssl \
       --with-openssl-rpath=auto \
       --prefix=/usr/local/python-3.x.x
   $ make -j8
   $ make altinstall
   ```

참고

OpenSSL의 패치 릴리스는 이전 버전과 호환되는 ABI를 갖습니다. OpenSSL을 갱신하기 위해 파이썬을 다시 컴파일할 필요가 없습니다. 사용자 정의 OpenSSL 설치를 더 새로운 버전으로 교체하는 것으로 충분합니다.
