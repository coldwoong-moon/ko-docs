<!-- 원문: https://git-scm.com/book/en/v2/Getting-Started-Installing-Git | Git (Pro Git) 2판 | 라이선스: CC BY-NC-SA 3.0 | 번역 상태: 완료 -->

# Git 설치

Git을 사용하려면 우선 설치해야 한다.
이미 설치했으면 최신 버전으로 업데이트하는 게 좋다.
패키지를 설치하거나 별도의 인스톨러로 설치할 수 있다. 아니면 직접 소스코드를 내려받아서 컴파일할 수도 있다.

참고

이 책은 Git 버전 2를 기준으로 썼다.
Git은 하위 호환성을 아주 잘 유지하기 때문에 최신 버전이라면 문제없이 동작한다.
이 책에서 사용하는 명령 대부분은 아주 오래된 Git 버전에서도 동작하지만, 일부는 동작하지 않거나 미묘하게 다르게 동작할 수 있다.

## Linux에 설치

Linux에서 패키지로 Git을 설치할 때는 보통 각 배포판에서 사용하는 패키지 관리도구를 사용하여 설치한다.
Fedora(또는 비슷하게 RPM 기반 패키지 시스템을 사용하는 RHEL, CentOS)에서는 아래와 같이 `dnf` 를 사용 한다.

```
$ sudo dnf install git-all
```

Ubuntu등의 데비안 계열 배포판에서는 `apt` 를 사용한다.

```
$ sudo apt install git-all
```

다른 Unix 배포판에 설치하려면 <https://git-scm.com/download/linux> 에서 확인하라.

## macOS에 설치

macOS에 Git을 설치하는 방법은 여러 가지다.
가장 쉬운 방법은 아마 Xcode Command Line Tools를 설치하는 것이다.
Mavericks(10.9) 이상에서는 Terminal에서 `git` 을 처음 실행하기만 하면 설치할 수 있다.

```
$ git --version
```

만약 Git이 시스템에 설치되어있지 않은 경우, 설치할 수 있도록 안내 메시지가 뜰 것이다.

좀 더 최신 버전이 필요하면 바이너리 인스톨러로 설치할 수 있다.
macOS용 Git 인스톨러는 Git 웹사이트에서 관리하고 있으며 <https://git-scm.com/download/mac> 에서 내려받는다.

![Git macOS 인스톨러.](../../../git/images/git-osx-installer.png.webp)

그림 7. Git macOS 인스톨러.

## Windows에 설치

Windows에 Git을 설치하는 방법은 여러 가지다.
공식 배포판은 Git 웹사이트에서 내려받을 수 있다.
<https://git-scm.com/download/win>에 가면 자동으로 다운로드가 시작된다.
이 프로젝트가 'Git for Windows’인데, Git 자체와는 다른 별도의 프로젝트다. 자세한 정보는 <https://gitforwindows.org>에서 확인한다.

자동화된 설치 방식은 [Git Chocolatey 패키지](https://community.chocolatey.org/packages/git)를 통해 이용해볼 수 있다.
패키지는 커뮤니티에 의해 운영되는 프로그램인 점을 알려드린다.

## 소스코드로 설치하기

가장 최신 버전이 필요하면 소스코드로 설치하는 것이 좋다. 바이너리 인스톨러는 약간 늦는다.
최근 Git은 매우 성숙해서 변경이 크지 않지만, 그래도 약간 차이 난다.

Git을 설치하려면 Git이 의존하고 있는 라이브러리인 autotools, curl, zlib, openssl, expat, libiconv등이 필요하다.
예를 들어 `dnf` 을 사용하는 Fedora등의 시스템이나 `apt-get` 이 있는 데비안 계열 시스템이면 아래 명령어 중 하나를 실행하여 필요한 패키지를 설치할 수 있다.

```
$ sudo dnf install dh-autoreconf curl-devel expat-devel gettext-devel \
  openssl-devel perl-devel zlib-devel
$ sudo apt-get install dh-autoreconf libcurl4-gnutls-dev libexpat1-dev \
  gettext libz-dev libssl-dev
```

문서를 여러 형식(doc, html, info)으로 추가하려면 아래의 의존 패키지가 더 필요하다.

```
$ sudo dnf install asciidoc xmlto docbook2X
$ sudo apt-get install asciidoc xmlto docbook2x
```

참고

RHEL과 CentOS, Scientific Linux 같은 RHEL 파생 배포판의 사용자는 `docbook2X` 패키지를 내려받기 위해 [EPEL 저장소를 활성화](https://docs.fedoraproject.org/en-US/epel/#how_can_i_use_these_extra_packages)해야 한다.

데비안 계열 시스템이면 `install-info` 패키지도 설치해야 한다.

```
$ sudo apt-get install install-info
```

RPM을 사용하는 Fedora나 비슷한 시스템을 사용한다면 `getopt` 패키지도 설치해야 한다(이는 데비안 계열 시스템에는 이미 설치되어 있다).

```
$ sudo dnf install getopt
```

Fedora/RHEL/RHEL 계열 사용자라면 아래 명령도 필요하다.

```
$ sudo ln -s /usr/bin/db2x_docbook2texi /usr/bin/docbook2x-texi
```

실행파일 이름이 달라서 그렇다.

모든 준비가 완료되면, 최신 배포 버전을 가져와야 한다.
Kernel.org(<https://www.kernel.org/pub/software/scm/git>)에서 내려받을 수도 있고 GitHub에 있는 미러(<https://github.com/git/git/tags>)에서도 받을 수도 있다.
보통 GitHub 페이지에서 최신 버전을 내려받는 것이 더 간단하지만 kernel.org에는 배포 시그너처가 있어서 내려받은 것을 검증할 수 있다.

이제, 컴파일하고 설치하자.

```
$ tar -zxf git-2.8.0.tar.gz
$ cd git-2.8.0
$ make configure
$ ./configure --prefix=/usr
$ make all doc info
$ sudo make install install-doc install-html install-info
```

설치하고 나면 Git을 사용하여 Git 소스코드를 받아서 수정할 수도 있다.

```
$ git clone https://git.kernel.org/pub/scm/git/git.git
```
