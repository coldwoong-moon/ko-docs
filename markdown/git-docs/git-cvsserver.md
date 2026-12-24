<!-- 원문: https://git-scm.com/docs/git-cvsserver | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-cvsserver(1)

## 이름

git-cvsserver - Git용 CVS 서버 에뮬레이터

## 개요

SSH:

```text
export CVS_SERVER="git cvsserver"
cvs -d :ext:user@server/path/repo.git co <HEAD_name>
```

pserver (/etc/inetd.conf):

```text
cvspserver stream tcp nowait nobody /usr/bin/git-cvsserver git-cvsserver pserver
```

사용법:

```text
git-cvsserver [<options>] [pserver|server] [<directory> …]
```

## 설명

이 애플리케이션은 Git용 CVS 에뮬레이션 계층입니다.

기능은 매우 충실합니다. 그러나 모든 메서드가 구현된 것은 아니며, 구현된 메서드도 모든 스위치가 구현된 것은 아닙니다.

CLI CVS 클라이언트와 Eclipse CVS 플러그인을 모두 사용하여 테스트했습니다. 대부분의 기능은 두 클라이언트 모두에서 잘 동작합니다.

## 옵션

이 모든 옵션은 당연히 서버 쪽에서 강제할 때만 의미가 있습니다. [git-daemon(1)](git-daemon.md)의 옵션과 최대한 비슷하게 구현되었습니다.

--base-path &lt;path&gt;

:   요청된 CVSROOT 앞에 *path*를 붙입니다.

`--strict-paths`

:   하위 디렉터리로 재귀하는 것을 허용하지 않습니다.

`--export-all`

:   구성에서 `gitcvs.enabled`를 확인하지 않습니다. 이 옵션을 사용하려면 허용할 디렉터리 목록도 지정해야 합니다(아래 참고).

`-V`
`--version`

:   버전 정보를 출력하고 종료합니다.

`-h`
`-H`
`--help`

:   사용법 정보를 출력하고 종료합니다.

`<directory>`

:   나머지 인수는 디렉터리 목록을 제공합니다. 디렉터리를 지정하지 않으면 모두 허용됩니다. `--export-all`을 지정하지 않는 한 이 디렉터리 안의 저장소에는 여전히 `gitcvs.enabled` 구성 옵션이 필요합니다.

## 제한 사항

CVS 클라이언트는 태그나 브랜치를 만들거나 Git 병합을 수행할 수 없습니다.

*git-cvsserver*는 Git 브랜치를 CVS 모듈에 매핑합니다. CVS에서 모듈은 보통 하나 이상의 디렉터리를 나타내므로, 이는 대부분의 CVS 사용자가 예상하는 것과 매우 다릅니다.

## 설치

1. pserver로 CVS 접근을 제공하려면 /etc/inetd.conf에 다음과 같은 줄을 추가합니다.

    ```text
       cvspserver stream tcp nowait nobody git-cvsserver pserver
    ```

    참고: 일부 inetd 서버에서는 argv[0]의 값(즉 프로그램이 자신이 실행된 이름이라고 간주하는 이름)과 별개로 실행 파일의 이름을 지정할 수 있습니다. 이 경우 /etc/inetd.conf의 올바른 줄은 다음과 같습니다.

    ```text
       cvspserver stream tcp nowait nobody /usr/bin/git-cvsserver git-cvsserver pserver
    ```

    기본적으로 pserver는 익명 접근만 제공합니다. 커밋하려면 pserver 계정을 만들어야 합니다. cvsserver가 쓰기를 허용하게 할 저장소의 구성 파일에 gitcvs.authdb 설정을 추가하기만 하면 됩니다. 예를 들면 다음과 같습니다.

    ```text
       [gitcvs]
            authdb = /etc/cvsserver/passwd
    ```

    이 파일의 형식은 사용자 이름 뒤에 암호화된 비밀번호가 오는 것입니다. 예를 들면 다음과 같습니다.

    ```text
       myuser:sqkNi8zPf01HI
       myuser:$1$9K7FzU28$VfF6EoPYCJEYcVQwATgOP/
       myuser:$5$.NqmNH1vwfzGpV8B$znZIcumu1tNLATgV2l6e1/mY8RzhUDHMOaVOeL1cxV3
    ```

    Apache에 포함된 *htpasswd* 기능으로 이 파일을 만들 수 있지만, -d 옵션(또는 시스템이 지원하면 -B 옵션)을 사용하는 경우에만 가능합니다.

    가급적 플랫폼에서 비밀번호 해시 생성을 관리하는 시스템별 유틸리티(예: Linux의 mkpasswd, OpenBSD의 encrypt, NetBSD의 pwhash)를 사용하고 그 결과를 알맞은 위치에 붙여 넣으세요.

    그런 다음 pserver 방식으로 비밀번호를 제공합니다. 예를 들면 다음과 같습니다.

    ```text
       cvs -d:pserver:someuser:somepassword@server:/path/repo.git co <HEAD_name>
    ```

    SSH 접근에는 PATH에 Git 도구가 있어야 한다는 것 외에 특별한 설정이 필요하지 않습니다. CVS_SERVER 환경 변수를 받아들이지 않는 클라이언트가 있으면 *git-cvsserver*의 이름을 `cvs`로 바꿀 수 있습니다.

    참고: 최신 CVS 버전(&gt;= 1.12.11)은 다음과 같이 CVSROOT에 CVS_SERVER를 직접 지정하는 것도 지원합니다.

    ```text
       cvs -d ":ext;CVS_SERVER=git cvsserver:user@server/path/repo.git" co <HEAD_name>
    ```

    이 방식은 값이 *CVS/Root* 파일에 저장되므로 올바른 환경 변수를 항상 설정해야 한다는 걱정을 하지 않아도 된다는 장점이 있습니다. *git-shell*로 제한된 SSH 사용자는 CVS_SERVER로 기본값을 재정의할 필요가 없습니다(재정의해서도 안 됩니다). *git-shell*은 `cvs`를 *git-cvsserver*를 뜻하는 것으로 이해하며, 상대편이 실제 *cvs*를 실행하는 것처럼 더 잘 가장하기 때문입니다.

2. CVS에서 접근할 수 있게 하려는 저장소마다 저장소의 구성을 편집하여 다음 섹션을 추가해야 합니다.

    ```text
       [gitcvs]
            enabled=1
            # optional for debugging
            logFile=/path/to/logfile
    ```

    참고: *git-cvsserver*를 호출할 각 사용자에게 로그 파일과 데이터베이스([데이터베이스 백엔드](#dbbackend) 참고)에 대한 쓰기 권한이 있는지 확인해야 합니다. SSH로 쓰기 접근을 제공하려면 당연히 사용자에게 Git 저장소 자체에 대한 쓰기 권한도 필요합니다.

    또한 `cvs commit`이 동작하려면 각 저장소가 "베어"(Git 인덱스 파일이 없음) 상태인지 확인해야 합니다. [gitcvs-migration(7)](gitcvs-migration.md)을 참고하세요.

    <a id="configaccessmethod"></a>

    모든 구성 변수는 특정 접근 방식에 대해 재정의할 수도 있습니다. 유효한 방식 이름은 "ext"(SSH 접근용)와 "pserver"입니다. 다음 구성 예는 SSH 접근은 계속 허용하면서 pserver 접근을 비활성화합니다.

    ```text
       [gitcvs]
            enabled=0

       [gitcvs "ext"]
            enabled=1
    ```

3. 체크아웃 명령에서 CVSROOT/CVS_SERVER를 직접 지정하여 *CVS/Root* 파일에 자동으로 저장되게 하지 않았다면, 환경에서 명시적으로 설정해야 합니다. CVSROOT는 평소처럼 설정하되 디렉터리는 적절한 Git 저장소를 가리켜야 합니다. 위와 마찬가지로 *git-shell*로 제한되지 *않은* SSH 클라이언트의 경우 CVS_SERVER를 *git-cvsserver*로 설정해야 합니다.

    ```text
       export CVSROOT=:ext:user@server:/var/git/project.git
       export CVS_SERVER="git cvsserver"
    ```

4. 커밋을 만들 SSH 클라이언트의 경우, 서버 쪽 .ssh/environment 파일(또는 각자의 셸에 따라 .bashrc 등)이 GIT_AUTHOR_NAME, GIT_AUTHOR_EMAIL, GIT_COMMITTER_NAME, GIT_COMMITTER_EMAIL에 적절한 값을 내보내는지 확인하세요. 로그인 셸이 bash인 SSH 클라이언트라면 .bashrc가 합리적인 대안이 될 수 있습니다.
5. 이제 클라이언트가 프로젝트를 체크아웃할 수 있습니다. CVS *모듈* 이름을 사용하여 체크아웃할 Git *헤드(head)*를 나타냅니다. `-d <dir-name>`으로 다르게 지정하지 않는 한 이 이름은 새로 체크아웃한 디렉터리의 이름도 됩니다. 예를 들어 다음은 *master* 브랜치를 `project-master` 디렉터리로 체크아웃합니다.

    ```text
       cvs co -d project-master master
    ```

## 데이터베이스 백엔드 {#dbbackend}

*git-cvsserver*는 일관된 CVS 리비전 번호를 유지하기 위해 Git 헤드(즉 CVS 모듈)마다 데이터베이스를 하나씩 사용하여 저장소에 관한 정보를 저장합니다. 데이터베이스는 커밋할 때마다 업데이트해야(즉 써야) 합니다.

(*git-cvsserver*를 사용하지 않고) `git`을 직접 사용하여 커밋하면, 접근 방식과 요청된 작업에 관계없이 *git-cvsserver*가 다음에 저장소에 접근할 때 업데이트가 이루어져야 합니다.

따라서 (예를 들어 pserver 방식을 사용하여) 읽기 접근만 제공하더라도, *git-cvsserver*가 안정적으로 동작하려면 데이터베이스에 대한 쓰기 권한이 있어야 합니다(그렇지 않으면 *git-cvsserver*를 실행할 때마다 데이터베이스가 최신 상태인지 직접 확인해야 합니다).

기본적으로 Git 디렉터리에 있는 `gitcvs.<module-name>.sqlite`라는 이름의 SQLite 데이터베이스를 사용합니다. SQLite 백엔드는 쓸 때 데이터베이스 파일과 같은 디렉터리에 임시 파일을 만들므로, *git-cvsserver*를 사용하는 사용자에게 디렉터리에 대한 쓰기 권한도 주지 않고 데이터베이스 파일에 대한 쓰기 권한만 주는 것으로는 충분하지 않을 수 있다는 점에 유의하세요.

추적 중인 브랜치가 변경된 후에는 데이터베이스를 일관된 형태로 안정적으로 다시 생성할 수 없습니다. 예: 병합된 브랜치의 경우 *git-cvsserver*는 하나의 개발 브랜치만 추적하며, *git merge* 후에 증분 업데이트된 데이터베이스는 처음부터 다시 생성한 데이터베이스와 다른 브랜치를 추적할 수 있어 CVS 리비전 번호가 일치하지 않게 됩니다. `git-cvsserver`는 병합 전에 증분 방식으로 실행되었다면 어느 브랜치를 골랐을지 알 방법이 없습니다. 따라서 데이터베이스를 전부 또는 (오래된 백업에서) 일부 다시 생성해야 한다면 기존 CVS 샌드박스를 의심해야 합니다.

다음 구성 변수로 데이터베이스 백엔드를 구성할 수 있습니다.

### 데이터베이스 백엔드 구성

*git-cvsserver*는 Perl DBI 모듈을 사용합니다. 이 변수들을 변경할 때는 해당 모듈의 문서도 읽어 보세요. 특히 `DBI-`&gt;`connect`()에 관한 부분을 읽으세요.

gitcvs.dbName

:   데이터베이스 이름입니다. 정확한 의미는 선택한 데이터베이스 드라이버에 따라 다르며, SQLite에서는 파일 이름입니다. 변수 치환을 지원합니다(아래 참고). 세미콜론(;)은 포함할 수 없습니다. 기본값: *%Ggitcvs.%m.sqlite*

gitcvs.dbDriver

:   사용할 DBI 드라이버입니다. 여기에는 사용 가능한 모든 드라이버를 지정할 수 있지만 동작하지 않을 수도 있습니다. cvsserver는 *DBD::SQLite*로 테스트되었고, *DBD::Pg*에서는 동작한다고 보고되었으며, *DBD::mysql*에서는 동작하지 **않는다고** 보고되었습니다. 이 기능은 실험적인 것으로 간주하세요. 콜론(`:`)은 포함할 수 없습니다. 기본값: *SQLite*

gitcvs.dbuser

:   데이터베이스 사용자입니다. SQLite에는 데이터베이스 사용자라는 개념이 없으므로 `dbDriver`를 설정할 때만 유용합니다. 변수 치환을 지원합니다(아래 참고).

gitcvs.dbPass

:   데이터베이스 비밀번호입니다. SQLite에는 데이터베이스 비밀번호라는 개념이 없으므로 `dbDriver`를 설정할 때만 유용합니다.

gitcvs.dbTableNamePrefix

:   데이터베이스 테이블 이름 접두사입니다. 변수 치환을 지원합니다(아래 참고). 알파벳이 아닌 문자는 모두 밑줄로 바뀝니다.

모든 변수는 접근 방식별로도 설정할 수 있습니다. [위](#configaccessmethod)를 참고하세요.

#### 변수 치환

`dbDriver`와 `dbUser`에서는 다음 변수를 사용할 수 있습니다.

%G

:   Git 디렉터리 이름

%g

:   영숫자, ., `-`를 제외한 모든 문자를 `_`로 바꾼 Git 디렉터리 이름(원한다면 디렉터리 이름을 파일 이름에 더 쉽게 사용할 수 있게 해 줍니다)

%m

:   CVS 모듈/Git 헤드 이름

%a

:   접근 방식("ext" 또는 "pserver" 중 하나)

%u

:   *git-cvsserver*를 실행하는 사용자의 이름입니다. 이름을 확인할 수 없으면 숫자 uid를 사용합니다.

## 환경

이 변수들은 일부 상황에서 명령줄 옵션의 필요성을 없애 주어, git-shell을 통한 제한된 사용을 더 쉽게 해 줍니다.

GIT_CVSSERVER_BASE_PATH

:   이 변수는 --base-path의 인수를 대체합니다.

GIT_CVSSERVER_ROOT

:   이 변수는 `<directory>`... 인수 목록을 대체하여 단일 디렉터리를 지정합니다. `--export-all`을 지정하지 않는 한 저장소에는 여전히 `gitcvs.enabled` 구성 옵션이 필요합니다.

이 환경 변수들을 설정하면 해당하는 명령줄 인수를 사용할 수 없습니다.

## ECLIPSE CVS 클라이언트 참고 사항

Eclipse CVS 클라이언트로 체크아웃하려면 다음과 같이 합니다.

1. "Create a new project → From CVS checkout"을 선택합니다.
2. 새 위치를 만듭니다. 올바른 프로토콜을 선택하는 방법은 아래 참고 사항을 보세요.
3. 사용 가능한 *모듈*을 살펴봅니다. 저장소의 헤드 목록이 나타납니다. 여기서는 트리를 살펴볼 수 없고 헤드만 볼 수 있습니다.
4. 어떤 브랜치/태그를 체크아웃할지 물으면 `HEAD`를 선택합니다. .project 파일을 커밋하지 않도록 "launch commit wizard"의 선택을 해제합니다.

프로토콜 참고 사항: pserver로 익명 접근을 사용한다면 그것을 선택하면 됩니다. SSH 접근을 사용한다면 *ext* 프로토콜을 선택하고, Preferences→Team→CVS→ExtConnection 창에서 *ext* 접근을 구성해야 합니다. CVS_SERVER를 "`git cvsserver`"로 설정하세요. *ext*를 사용할 때는 비밀번호 지원이 좋지 않으므로 SSH 키를 반드시 설정해 두는 것이 좋습니다.

또는 Eclipse가 제공하는 비표준 extssh 프로토콜을 사용할 수도 있습니다. 이 경우 CVS_SERVER는 무시되며, 서버의 cvs 유틸리티를 *git-cvsserver*로 교체하거나 `.bashrc`를 조작하여 *cvs*를 호출하면 실제로는 *git-cvsserver*가 호출되게 해야 합니다.

## 동작이 확인된 클라이언트

- Debian의 CVS 1.12.9
- MacOSX의 CVS 1.11.17(Fink 패키지)
- MacOSX의 Eclipse 3.0, 3.1.2(Eclipse CVS 클라이언트 참고 사항 참고)
- TortoiseCVS

## 지원하는 작업

checkout, diff, status, update, log, add, remove, commit을 포함하여 일반적인 사용에 필요한 모든 작업을 지원합니다.

CVS 태그나 리비전 번호를 읽는 대부분의 CVS 명령 인수(보통 -r)가 동작하며, 모든 git refspec(태그, 브랜치, 커밋 ID 등)도 지원합니다. 그러나 기본 브랜치가 아닌 브랜치의 CVS 리비전 번호는 제대로 에뮬레이션되지 않으며, cvs log는 태그나 브랜치를 전혀 표시하지 않습니다. (주 브랜치가 아닌 브랜치의 CVS 리비전 번호는 겉으로는 CVS 리비전 번호와 비슷해 보이지만, 실제로는 분기 지점 이후의 리비전 수를 나타내는 것이 아니라 git 커밋 ID를 직접 인코딩한 것입니다.)

특정 브랜치를 체크아웃하는 방법은 두 가지입니다. 이 페이지의 다른 곳에서 설명한 것처럼 cvs checkout의 "module" 매개변수는 브랜치 이름으로 해석되며, 그것이 주 브랜치가 됩니다. cvs update -r로 다른 브랜치를 일시적으로 고정(sticky)하더라도 해당 샌드박스에서는 계속 주 브랜치로 남습니다. 또는 -r 인수로 실제로 체크아웃할 다른 브랜치를 나타낼 수도 있으며, 이때도 모듈은 여전히 "주" 브랜치입니다. (현재 구현 기준의) 장단점은 다음과 같습니다. 새 "모듈"마다 해당 모듈의 이력이 담긴 새 데이터베이스가 디스크에 만들어지고, 데이터베이스가 만들어진 후에는 그 주 브랜치에 대한 작업이 빠릅니다. 반면 -r은 추가 디스크 공간을 차지하지 않지만 cvs update 같은 많은 작업에서 상당히 느릴 수 있습니다.

CVS가 허용하지 않는 문자가 들어 있는 git refspec을 참조하려면 두 가지 방법이 있습니다. 첫째, git refspec을 적절한 CVS -r 인수에 직접 제공하면 그냥 동작할 수도 있습니다. 일부 CVS 클라이언트는 인수의 유효성을 그다지 검사하지 않는 것 같습니다. 둘째, 그것이 실패하면 CVS 태그에 유효한 문자만 사용하는 특수 문자 이스케이프 방식을 사용할 수 있습니다. (밑줄("\_"), 대시("-"), 한 글자 또는 두 글자, 대시("-")) 형태의 4~5자 시퀀스는 그 한 글자 또는 두 글자에 따라 다양한 문자를 인코딩할 수 있습니다. "s"는 슬래시("/"), "p"는 마침표("."), "u"는 밑줄("\_")을 나타내며, 16진수 두 자리는 임의의 바이트 값(보통 ASCII 번호이거나 UTF-8로 인코딩된 문자의 일부)을 나타냅니다.

레거시 모니터링 작업(edit, watch 및 관련 작업)은 지원하지 않습니다. 현 단계에서는 내보내기와 태그 지정(태그와 브랜치)을 지원하지 않습니다.

### CRLF 줄 끝 변환

기본적으로 서버는 모든 파일의 `-k` 모드를 비워 두며, 이 때문에 CVS 클라이언트는 이 파일들을 일부 플랫폼에서 줄 끝 변환의 대상이 되는 텍스트 파일로 취급합니다.

`gitcvs.usecrlfattr` 구성 변수를 설정하면 서버가 줄 끝 변환 어트리뷰트를 사용하여 파일의 `-k` 모드를 설정하게 할 수 있습니다. 줄 끝 변환에 대한 자세한 내용은 [gitattributes(5)](gitattributes.md)를 참고하세요.

한편 `gitcvs.usecrlfattr` 구성이 활성화되어 있지 않거나 어트리뷰트로 파일 이름을 자동 감지할 수 없으면, 서버는 `gitcvs.allBinary` 구성을 기본 설정으로 사용합니다. `gitcvs.allBinary`가 설정되어 있으면 달리 지정되지 않은 파일은 *-kb* 모드가 기본값이 됩니다. 그렇지 않으면 `-k` 모드를 비워 둡니다. 그러나 `gitcvs.allBinary`가 "guess"로 설정되어 있으면 파일 내용을 바탕으로 올바른 `-k` 모드를 추측합니다.

*cvs*와 최대한 일관되게 하려면 `gitcvs.usecrlfattr`를 true로, `gitcvs.allBinary`를 "guess"로 설정하여 기본값을 재정의하는 것이 아마 가장 좋을 것입니다.

## 의존성

*git-cvsserver*는 DBD::SQLite에 의존합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
