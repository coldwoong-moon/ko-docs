<!-- 원문: https://git-scm.com/docs/git-web--browse | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-web--browse(1)

## 이름

git-web--browse - 웹 브라우저를 실행하는 Git 도우미 스크립트

## 개요

```text
git web--browse [<options>] (<URL>|<file>)…
```

## 설명

이 스크립트는 인수로 전달된 URL과 FILE을, 가능한 한 이미 열려 있는 웹 브라우저의 새 탭에 HTML 페이지로 표시하려고 시도합니다.

현재 다음 브라우저(또는 명령)가 지원됩니다.

- firefox (KDE를 사용하지 않는 X Window에서의 기본값)
- iceweasel
- seamonkey
- iceape
- chromium (chromium-browser로도 지원됨)
- google-chrome (chrome으로도 지원됨)
- konqueror (KDE에서의 기본값, 아래의 *konqueror에 대한 참고* 참고)
- opera
- w3m (그래픽 환경 외부에서의 기본값)
- elinks
- links
- lynx
- dillo
- open (Mac OS X GUI에서의 기본값)
- start (MinGW에서의 기본값)
- cygstart (Cygwin에서의 기본값)
- xdg-open

사용자 정의 명령을 지정할 수도 있습니다.

## 옵션

-b &lt;browser&gt;
`--browser=<browser>`

:   지정된 브라우저를 사용합니다. 지원되는 브라우저 목록에 있어야 합니다.

-t &lt;browser&gt;
`--tool=<browser>`

:   위와 같습니다.

-c &lt;conf.var&gt;
`--config=<conf.var>`

:   Git 구성 파일에서 CONF.VAR를 조회합니다. 설정되어 있으면 그 값이 사용할 브라우저를 지정합니다.

## 구성 변수

### CONF.VAR(-c 옵션에서 지정)와 web.browser

웹 브라우저는 -c(또는 --config) 명령줄 옵션으로 전달된 구성 변수를 사용하거나, 이 옵션을 사용하지 않는 경우 `web.browser` 구성 변수를 사용하여 지정할 수 있습니다.

### browser.&lt;tool&gt;.path

구성 변수 `browser.<tool>.path`를 설정하여 선호하는 브라우저의 전체 경로를 명시적으로 제공할 수 있습니다. 예를 들어 *browser.firefox.path*를 설정하여 firefox의 절대 경로를 구성할 수 있습니다. 그렇지 않으면 *git web--browse*는 해당 도구를 PATH에서 사용할 수 있다고 가정합니다.

### browser.&lt;tool&gt;.cmd

옵션이나 구성 변수로 지정한 브라우저가 지원되는 브라우저가 아니면, 해당하는 `browser.<tool>.cmd` 구성 변수를 조회합니다. 이 변수가 존재하면 *git web--browse*는 지정된 도구를 사용자 정의 명령으로 취급하고, 셸 eval을 사용하여 URL을 인수로 전달해 명령을 실행합니다.

## konqueror에 대한 참고

명령줄 옵션이나 구성 변수로 *konqueror*를 지정하면, 가능한 경우 이미 열려 있는 konqueror의 새 탭에서 HTML 매뉴얼 페이지를 열기 위해 *kfmclient*를 실행합니다.

일관성을 위해 *browser.konqueror.path*가 `A_PATH_TO/konqueror`와 같이 설정된 경우에도 이러한 방법을 시도합니다. 즉, 대신 `A_PATH_TO/kfmclient`를 실행하려고 시도합니다.

정말로 *konqueror*를 사용하고 싶다면 다음과 같은 구성을 사용할 수 있습니다.

```text
        [web]
                browser = konq

        [browser "konq"]
                cmd = A_PATH_TO/konqueror
```

### git-config --global에 대한 참고

이러한 구성 변수는 아마도 `--global` 플래그를 사용하여 설정하는 것이 좋습니다. 예를 들면 다음과 같습니다.

```text
$ git config --global web.browser firefox
```

저장소별이라기보다는 사용자별 설정에 더 가깝기 때문입니다. 자세한 내용은 [git-config(1)](git-config.md)을 참고하세요.

## GIT

[git(1)](git.md) 모음의 일부입니다.
