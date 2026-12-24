<!-- 원문: https://git-scm.com/docs/git-http-backend | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-http-backend(1)

## 이름

git-http-backend - HTTP를 통한 Git의 서버 측 구현

## 개요

```text
git http-backend
```

## 설명

http:// 및 https:// 프로토콜을 통해 저장소에 접근하는 Git 클라이언트에 Git 저장소의 내용을 제공하는 간단한 CGI 프로그램입니다. 이 프로그램은 스마트 HTTP 프로토콜과 하위 호환되는 덤(dumb) HTTP 프로토콜을 모두 사용하여 페치하는 클라이언트와, 스마트 HTTP 프로토콜을 사용하여 푸시하는 클라이언트를 지원합니다. 올바르게 구성하면 Git의 더 효율적인 "v2" 프로토콜도 지원합니다. 아래 [환경](#ENVIRONMENT) 절에 있는 `GIT_PROTOCOL`에 관한 설명을 참고하세요.

이 프로그램은 디렉터리에 매직 파일 "git-daemon-export-ok"가 있는지 확인하고, 이런 방식으로 내보내도록 명시적으로 표시되지 않은 Git 디렉터리는 내보내기를 거부합니다(`GIT_HTTP_EXPORT_ALL` 환경 변수가 설정된 경우는 제외).

기본적으로 `upload-pack` 서비스만 활성화되며, 이는 *git fetch*, *git pull*, *git clone*에서 호출되는 *git fetch-pack* 및 *git ls-remote* 클라이언트에 서비스를 제공합니다. 클라이언트가 인증되면 `receive-pack` 서비스가 활성화되며, 이는 *git push*에서 호출되는 *git send-pack* 클라이언트에 서비스를 제공합니다.

## 서비스

이러한 서비스는 저장소별 구성 파일을 사용하여 활성화하거나 비활성화할 수 있습니다.

http.getanyfile

:   upload pack 서비스를 사용할 수 없는 1.6.6 이전 버전의 Git 클라이언트에 서비스를 제공합니다. 활성화하면 클라이언트는 더 이상 브랜치에서 도달할 수 없지만 여전히 존재하는 객체를 포함하여 저장소 안의 모든 파일을 읽을 수 있습니다. 기본적으로 활성화되어 있지만, 이 구성 값을 `false`로 설정하여 저장소에서 비활성화할 수 있습니다.

http.uploadpack

:   *git fetch-pack* 및 *git ls-remote* 클라이언트에 서비스를 제공합니다. 기본적으로 활성화되어 있지만, 이 구성 값을 `false`로 설정하여 저장소에서 비활성화할 수 있습니다.

http.receivepack

:   *git send-pack* 클라이언트에 서비스를 제공하여 푸시를 허용합니다. 기본적으로 익명 사용자에게는 비활성화되어 있고, 웹 서버가 인증한 사용자에게는 활성화되어 있습니다. 이 항목을 `false`로 설정하여 비활성화하거나, `true`로 설정하여 익명 사용자를 포함한 모든 사용자에게 활성화할 수 있습니다.

http.uploadarchive

:   HTTP/HTTPS 프로토콜을 통한 원격 아카이브를 위해 *git archive* 클라이언트에 서비스를 제공합니다. 기본적으로 비활성화되어 있습니다. 프로토콜 v2에서만 동작합니다.

## URL 변환

디스크에 있는 저장소의 위치를 결정하기 위해 *git http-backend*는 웹 서버가 자동으로 설정하는 환경 변수 PATH_INFO와, 웹 서버 구성에서 수동으로 설정해야 하는 GIT_PROJECT_ROOT를 이어 붙입니다. GIT_PROJECT_ROOT가 설정되지 않으면 *git http-backend*는 역시 웹 서버가 자동으로 설정하는 PATH_TRANSLATED를 읽습니다.

## 예제 {#EXAMPLES}

다음 예제는 모두 `http://$hostname/git/foo/bar.git`을 `/var/www/git/foo/bar.git`에 매핑합니다.

Apache 2.x

:   mod_cgi, mod_alias, mod_env가 활성화되어 있는지 확인하고, GIT_PROJECT_ROOT(또는 DocumentRoot)를 적절히 설정한 다음, CGI에 대한 ScriptAlias를 생성합니다.

    ```text
    SetEnv GIT_PROJECT_ROOT /var/www/git
    SetEnv GIT_HTTP_EXPORT_ALL
    ScriptAlias /git/ /usr/libexec/git-core/git-http-backend/

    # This is not strictly necessary using Apache and a modern version of
    # git-http-backend, as the webserver will pass along the header in the
    # environment as HTTP_GIT_PROTOCOL, and http-backend will copy that into
    # GIT_PROTOCOL. But you may need this line (or something similar if you
    # are using a different webserver), or if you want to support older Git
    # versions that did not do that copying.
    #
    # Having the webserver set up GIT_PROTOCOL is perfectly fine even with
    # modern versions (and will take precedence over HTTP_GIT_PROTOCOL,
    # which means it can be used to override the client's request).
    SetEnvIf Git-Protocol ".*" GIT_PROTOCOL=$0
    ```

    익명 읽기 접근은 허용하되 쓰기 접근에는 인증을 요구하려면, 초기 참조 알림(쿼리 문자열의 service 매개변수를 통해 푸시로 감지함)과 receive-pack 호출 자체에 모두 인가를 요구합니다.

    ```text
    RewriteCond %{QUERY_STRING} service=git-receive-pack [OR]
    RewriteCond %{REQUEST_URI} /git-receive-pack$
    RewriteRule ^/git/ - [E=AUTHREQUIRED:yes]

    <LocationMatch "^/git/">
            Order Deny,Allow
            Deny from env=AUTHREQUIRED

            AuthType Basic
            AuthName "Git Access"
            Require group committers
            Satisfy Any
            ...
    </LocationMatch>
    ```

    쿼리 문자열을 일치시키는 데 사용할 `mod_rewrite`가 없다면, 다음과 같이 `git-receive-pack` 자체만 보호하는 것으로 충분합니다.

    ```text
    <LocationMatch "^/git/.*/git-receive-pack$">
            AuthType Basic
            AuthName "Git Access"
            Require group committers
            ...
    </LocationMatch>
    ```

    이 모드에서 서버는 초기 접촉 중이 아니라 클라이언트가 실제로 푸시의 객체 협상 단계를 시작할 때까지 인증을 요청하지 않습니다. 따라서 푸시를 받아들여야 하는 모든 저장소에서 `http.receivepack` 구성 옵션도 활성화해야 합니다. `http.receivepack`이 설정되지 않은 경우의 기본 동작은 인증되지 않은 사용자의 모든 푸시를 거부하는 것입니다. 따라서 초기 요청은 인증 기회조차 주지 않고 클라이언트에 `403 Forbidden`을 보고합니다.

    읽기와 쓰기 모두에 인증을 요구하려면 저장소 또는 그 상위 디렉터리 중 하나를 감싸는 Location 지시문을 사용합니다.

    ```text
    <Location /git/private>
            AuthType Basic
            AuthName "Private Git Access"
            Require group committers
            ...
    </Location>
    ```

    같은 url에서 gitweb을 제공하려면 *git http-backend*가 처리할 수 있는 URL에만 ScriptAliasMatch를 사용하고 나머지는 gitweb으로 전달합니다.

    ```text
    ScriptAliasMatch \
            "(?x)^/git/(.*/(HEAD | \
                            info/refs | \
                            objects/(info/[^/]+ | \
                                     [0-9a-f]{2}/[0-9a-f]{38} | \
                                     pack/pack-[0-9a-f]{40}\.(pack|idx)) | \
                            git-(upload|receive)-pack))$" \
            /usr/libexec/git-core/git-http-backend/$1

    ScriptAlias /git/ /var/www/cgi-bin/gitweb.cgi/
    ```

    단일 저장소에서 서로 다른 [gitnamespaces(7)](gitnamespaces.md)의 여러 저장소를 제공하려면 다음과 같이 합니다.

    ```text
    SetEnvIf Request_URI "^/git/([^/]*)" GIT_NAMESPACE=$1
    ScriptAliasMatch ^/git/[^/]*(.*) /usr/libexec/git-core/git-http-backend/storage.git$1
    ```

가속 정적 Apache 2.x

:   위와 비슷하지만, Apache를 사용하여 디스크에 저장된 정적 파일을 반환할 수 있습니다. 많은 시스템에서 Apache가 커널에 파일 시스템에서 네트워크로 파일 내용을 직접 복사하도록 요청할 수 있으므로 더 효율적일 수 있습니다.

    ```text
    SetEnv GIT_PROJECT_ROOT /var/www/git

    AliasMatch ^/git/(.*/objects/[0-9a-f]{2}/[0-9a-f]{38})$          /var/www/git/$1
    AliasMatch ^/git/(.*/objects/pack/pack-[0-9a-f]{40}.(pack|idx))$ /var/www/git/$1
    ScriptAlias /git/ /usr/libexec/git-core/git-http-backend/
    ```

    이를 gitweb 구성과 조합할 수 있습니다.

    ```text
    SetEnv GIT_PROJECT_ROOT /var/www/git

    AliasMatch ^/git/(.*/objects/[0-9a-f]{2}/[0-9a-f]{38})$          /var/www/git/$1
    AliasMatch ^/git/(.*/objects/pack/pack-[0-9a-f]{40}.(pack|idx))$ /var/www/git/$1
    ScriptAliasMatch \
            "(?x)^/git/(.*/(HEAD | \
                            info/refs | \
                            objects/info/[^/]+ | \
                            git-(upload|receive)-pack))$" \
            /usr/libexec/git-core/git-http-backend/$1
    ScriptAlias /git/ /var/www/cgi-bin/gitweb.cgi/
    ```

Lighttpd

:   `mod_cgi`, `mod_alias`, `mod_auth`, `mod_setenv`가 로드되었는지 확인한 다음, `GIT_PROJECT_ROOT`를 적절히 설정하고 모든 요청을 CGI로 리디렉션합니다.

    ```text
    alias.url += ( "/git" => "/usr/lib/git-core/git-http-backend" )
    $HTTP["url"] =~ "^/git" {
            cgi.assign = ("" => "")
            setenv.add-environment = (
                    "GIT_PROJECT_ROOT" => "/var/www/git",
                    "GIT_HTTP_EXPORT_ALL" => ""
            )
    }
    ```

    익명 읽기 접근은 허용하되 쓰기 접근에는 인증을 요구하려면 다음과 같이 합니다.

    ```text
    $HTTP["querystring"] =~ "service=git-receive-pack" {
            include "git-auth.conf"
    }
    $HTTP["url"] =~ "^/git/.*/git-receive-pack$" {
            include "git-auth.conf"
    }
    ```

    여기에서 `git-auth.conf`는 다음과 같은 모습입니다.

    ```text
    auth.require = (
            "/" => (
                    "method" => "basic",
                    "realm" => "Git Access",
                    "require" => "valid-user"
                   )
    )
    # ...and set up auth.backend here
    ```

    읽기와 쓰기 모두에 인증을 요구하려면 다음과 같이 합니다.

    ```text
    $HTTP["url"] =~ "^/git/private" {
            include "git-auth.conf"
    }
    ```

## 환경 {#ENVIRONMENT}

*git http-backend*는 호출하는 웹 서버가 설정한 다음을 비롯한 `CGI` 환경 변수에 의존합니다.

- PATH_INFO(GIT_PROJECT_ROOT가 설정된 경우, 그렇지 않으면 PATH_TRANSLATED)
- REMOTE_USER
- REMOTE_ADDR
- CONTENT_TYPE
- QUERY_STRING
- REQUEST_METHOD

`GIT_HTTP_EXPORT_ALL` 환경 변수를 *git-http-backend*에 전달하면, 저장소의 내보내기를 허용하기 전에 각 저장소에서 "git-daemon-export-ok" 파일을 확인하는 과정을 우회할 수 있습니다.

`GIT_HTTP_MAX_REQUEST_BUFFER` 환경 변수(또는 `http.maxRequestBuffer` 구성 옵션)를 설정하여 git이 페치 중에 처리할 가장 큰 참조 협상 요청을 변경할 수 있습니다. 더 큰 버퍼가 필요한 페치는 성공하지 못합니다. 이 값은 보통 변경할 필요가 없지만, 참조가 극도로 많은 저장소에서 페치하는 경우에는 도움이 될 수 있습니다. 값은 단위와 함께 지정할 수 있습니다(예: 100메가바이트의 경우 `100M`). 기본값은 10메가바이트입니다.

클라이언트는 `Git-Protocol` HTTP 헤더를 사용하여 (v2 프로토콜 같은) 선택적 프로토콜 기능을 탐색할 수 있습니다. 이를 지원하려면 해당 헤더의 내용이 `GIT_PROTOCOL` 환경 변수에 나타나야 합니다. 대부분의 웹 서버는 `HTTP_GIT_PROTOCOL` 변수를 통해 이 헤더를 CGI에 전달하며, `git-http-backend`는 이를 `GIT_PROTOCOL`에 자동으로 복사합니다. 그러나 일부 웹 서버는 전달할 헤더를 더 선별할 수 있으며, 이 경우 명시적으로 구성해야 합니다(앞의 [예제](#EXAMPLES) 절의 Apache 구성에 있는 `Git-Protocol` 언급 참고).

백엔드 프로세스는 GIT_COMMITTER_NAME을 *$REMOTE_USER*로, GIT_COMMITTER_EMAIL을 *${REMOTE_USER}@http.${REMOTE_ADDR}*로 설정하여, *git-receive-pack*이 생성하는 모든 reflog에 푸시를 수행한 원격 사용자를 식별하는 정보가 포함되도록 합니다.

*git-receive-pack*이 호출하는 각 훅에서 모든 `CGI` 환경 변수를 사용할 수 있습니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
