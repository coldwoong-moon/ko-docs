<!-- 원문: https://www.postgresql.org/docs/19/install-post.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 17.5. 설치 후 설정 {#INSTALL-POST}

## 17.5.1. 공유 라이브러리 {#INSTALL-POST-SHLIBS}

공유 라이브러리를 사용하는 일부 시스템에서는 새로 설치한 공유 라이브러리를 찾는 방법을 시스템에 알려 주어야 합니다. 이 작업이 필요하지 *않은* 시스템으로는 FreeBSD, Linux, NetBSD, OpenBSD, Solaris가 있습니다.

공유 라이브러리 검색 경로를 설정하는 방법은 플랫폼마다 다르지만, 가장 널리 쓰이는 방법은 환경 변수 `LD_LIBRARY_PATH`를 다음과 같이 설정하는 것입니다. Bourne 셸(`sh`, `ksh`, `bash`, `zsh`)에서는 다음과 같습니다.

```text
LD_LIBRARY_PATH=/usr/local/pgsql/lib
export LD_LIBRARY_PATH
```

`csh` 또는 `tcsh`에서는 다음과 같습니다.

```text
setenv LD_LIBRARY_PATH /usr/local/pgsql/lib
```

`/usr/local/pgsql/lib`는 [1](install-make.md#CONFIGURE)단계에서 `--libdir`에 설정한 값으로 바꾸세요. 이 명령들은 `/etc/profile`이나 `~/.bash_profile` 같은 셸 시작 파일에 넣어야 합니다. 이 방법의 주의 사항에 대한 유용한 정보를 [http://xahlee.info/UnixResource_dir/\_/ldpath.html](http://xahlee.info/UnixResource_dir/_/ldpath.html)에서 찾을 수 있습니다.

일부 시스템에서는 빌드하기 *전에* 환경 변수 `LD_RUN_PATH`를 설정하는 편이 나을 수 있습니다.

Cygwin에서는 라이브러리 디렉터리를 `PATH`에 넣거나 `.dll` 파일을 `bin` 디렉터리로 옮기세요.

확실하지 않으면 시스템의 매뉴얼 페이지(아마도 `ld.so`나 `rld`)를 참고하세요. 나중에 다음과 같은 메시지가 나타난다면,

```text
psql: error in loading shared libraries
libpq.so.2.1: cannot open shared object file: No such file or directory
```

이 단계가 필요했던 것입니다. 그때 처리하면 됩니다.

Linux를 사용하고 root 접근 권한이 있다면 설치 후에 다음을 실행하여,

```text
/sbin/ldconfig /usr/local/pgsql/lib
```

(또는 이에 해당하는 디렉터리로) 런타임 링커가 공유 라이브러리를 더 빨리 찾게 할 수 있습니다. 자세한 내용은 `ldconfig`의 매뉴얼 페이지를 참고하세요. FreeBSD, NetBSD, OpenBSD에서는 대신 다음 명령을 사용합니다.

```text
/sbin/ldconfig -m /usr/local/pgsql/lib
```

다른 시스템에는 이에 해당하는 명령이 알려져 있지 않습니다.

## 17.5.2. 환경 변수 {#INSTALL-POST-ENV-VARS}

`/usr/local/pgsql`이나 그 밖에 프로그램을 기본적으로 검색하지 않는 위치에 설치했다면, `/usr/local/pgsql/bin`(또는 [1](install-make.md#CONFIGURE)단계에서 `--bindir`에 설정한 값)을 `PATH`에 추가해야 합니다. 엄밀히 말해 꼭 필요한 것은 아니지만, PostgreSQL을 훨씬 편리하게 사용할 수 있습니다.

이렇게 하려면 `~/.bash_profile`(모든 사용자에게 적용하려면 `/etc/profile`) 같은 셸 시작 파일에 다음을 추가합니다.

```text
PATH=/usr/local/pgsql/bin:$PATH
export PATH
```

`csh`나 `tcsh`를 사용한다면 다음 명령을 사용합니다.

```sql
set path = ( /usr/local/pgsql/bin $path )
```

기본적으로 검색되는 위치에 설치한 것이 아니라면, 시스템이 man 문서를 찾을 수 있도록 셸 시작 파일에 다음과 같은 줄을 추가해야 합니다.

```text
MANPATH=/usr/local/pgsql/share/man:$MANPATH
export MANPATH
```

환경 변수 `PGHOST`와 `PGPORT`는 클라이언트 애플리케이션에 데이터베이스 서버의 호스트와 포트를 지정하며, 컴파일할 때 정해진 기본값을 재정의합니다. 클라이언트 애플리케이션을 원격으로 실행할 계획이라면, 데이터베이스를 사용하려는 모든 사용자가 `PGHOST`를 설정해 두면 편리합니다. 하지만 필수는 아닙니다. 대부분의 클라이언트 프로그램에는 이 설정을 명령줄 옵션으로 전달할 수 있습니다.
