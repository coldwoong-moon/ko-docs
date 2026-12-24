<!-- 원문: https://git-scm.com/docs/git-ls-remote | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-ls-remote(1)

## 이름

git-ls-remote - 원격 저장소의 참조 나열

## 개요

```text
git ls-remote [--branches] [--tags] [--refs] [--upload-pack=<exec>]
              [-q | --quiet] [--exit-code] [--get-url] [--sort=<key>]
              [--symref] [--show-object-format]
              [<repository> [<patterns>…]]
```

## 설명

원격 저장소에서 사용할 수 있는 참조를 연관된 객체 ID와 함께 표시합니다. 기본적으로 `HEAD`와 `refs/` 아래의 모든 참조를 표시합니다. 주석 태그는 벗겨 낸(peeled) 형태, 즉 가리키는 객체까지 재귀적으로 해석한 형태로도 표시합니다.

## 옵션

`-b`
`--branches`
`-t`
`--tags`

:   각각 로컬 브랜치와 로컬 태그로만 제한합니다. 이 옵션들은 상호 배타적이지 *않습니다*. 둘 다 지정하면 refs/heads와 refs/tags에 저장된 참조를 표시합니다. `--heads`와 `-h`는 `--branches`와 `-b`의 사용 중단된 동의어이며 향후 제거될 수 있습니다. 또한 명령줄에 다른 것 없이 `git ls-remote -h`만 사용하면 다른 git 하위 명령과 마찬가지로 도움말을 표시합니다.

`--refs`

:   출력에 `HEAD`나 벗겨 낸 태그를 표시하지 않습니다.

`-q`
`--quiet`

:   원격 URL을 표준 오류에 출력하지 않습니다.

`--upload-pack=<exec>`

:   원격 호스트에 있는 *git-upload-pack*의 전체 경로를 지정합니다. SSH로 접근하며 SSH 데몬이 사용자가 구성한 PATH를 사용하지 않는 저장소의 참조를 나열할 수 있게 해 줍니다.

`--exit-code`

:   원격 저장소에서 일치하는 참조를 찾지 못하면 상태 "2"로 종료합니다. 보통 이 명령은 일치하는 참조를 찾았는지와 관계없이 원격 저장소와 성공적으로 통신했음을 나타내기 위해 상태 "0"으로 종료합니다.

`--get-url`

:   "url.&lt;base&gt;.insteadOf" 구성 설정([git-config(1)](git-config.md) 참고)을 고려하여 지정한 원격 저장소의 URL을 확장하고, 원격과 통신하지 않은 채 종료합니다.

`--symref`

:   심볼릭 참조를 표시할 때 그것이 가리키는 객체에 더해, 그것이 가리키는 실제 참조도 표시합니다. 현재 upload-pack은 심볼릭 참조 HEAD만 표시하므로 ls-remote도 그것만 표시합니다.

`--show-object-format`

:   참조 앞에 원격의 객체 형식(해시 알고리즘)을 `object-format: <format>` 형태로 별도의 줄에 출력합니다(예: `object-format: sha256`). 참조가 전혀 없는 원격에서도 동작하므로, 원격에서 페치하거나 원격으로 푸시하기 전에 로컬 저장소에 필요한 객체 형식을 알아내는 데 사용할 수 있습니다.

`--sort=<key>`

:   지정한 키를 기준으로 정렬합니다. 값의 내림차순으로 정렬하려면 앞에 `-`를 붙입니다. "version:refname" 또는 "v:refname"을 지원합니다(태그 이름을 버전으로 취급합니다). "version:refname" 정렬 순서는 "versionsort.suffix" 구성 변수의 영향을 받을 수도 있습니다. 더 많은 정렬 옵션은 [git-for-each-ref(1)](git-for-each-ref.md)를 참고하세요. 단, `committerdate`처럼 객체 자체에 접근해야 하는 키는 아직 원격에서 객체를 페치하지 않은 참조에는 동작하지 않으며 `missing object` 오류가 발생한다는 점에 유의하세요.

-o &lt;option&gt;
`--server-option=<option>`

:   프로토콜 버전 2로 통신할 때 지정한 문자열을 서버로 전송합니다. 지정하는 문자열에는 NUL이나 LF 문자가 포함되어서는 안 됩니다. `--server-option=<option>`을 여러 개 지정하면 명령줄에 나열된 순서대로 모두 상대편에 전송합니다. 명령줄에서 `--server-option=<option>`을 지정하지 않으면 구성 변수 `remote.<name>.serverOption`의 값을 대신 사용합니다.

`<repository>`

:   조회할 "원격" 저장소입니다. 이 매개변수는 URL이거나 원격의 이름일 수 있습니다([git-fetch(1)](git-fetch.md)의 GIT URL 절과 원격 저장소 절 참고).

`<patterns>…`

:   지정하지 않으면 --heads와 --tags로 필터링한 뒤의 모든 참조를 표시합니다. &lt;patterns&gt;…를 지정하면 주어진 패턴 중 하나 이상과 일치하는 참조만 표시합니다. 각 패턴은 글롭([gitglossary(7)](gitglossary.md)의 `glob` 참고)으로 해석되어 참조의 "꼬리" 부분과 비교됩니다. 꼬리는 참조의 처음부터 시작하거나(따라서 `refs/heads/foo` 같은 전체 이름과 일치함) 슬래시 구분자부터 시작합니다(따라서 `bar`는 `refs/heads/bar`와 일치하지만 `refs/heads/foobar`와는 일치하지 않음).

## 출력

출력의 형식은 다음과 같습니다.

```text
<oid> TAB <ref> LF
```

주석 태그를 표시할 때 `--refs`를 지정하지 않으면 이러한 줄이 두 개 표시됩니다. 하나는 태그 자체의 참조 이름을 `<ref>`로 표시하고, 다른 하나는 `<ref>` 뒤에 `^{}`를 붙여 표시합니다. 후자 줄의 `<oid>`는 태그가 가리키는 객체의 이름을 나타냅니다.

## 예제

- `HEAD`와 `refs/` 아래의 모든 참조를 나열하고 태그를 벗겨 냅니다.

    ```text
    $ git ls-remote
    27d43aaaf50ef0ae014b88bba294f93658016a2e        HEAD
    950264636c68591989456e3ba0a5442f93152c1a        refs/heads/main
    d9ab777d41f92a8c1684c91cfb02053d7dd1046b        refs/heads/next
    d4ca2e3147b409459955613c152220f4db848ee1        refs/tags/v2.40.0
    73876f4861cd3d187a4682290ab75c9dccadbc56        refs/tags/v2.40.0^{}
    ```

- 지정한 패턴과 일치하는 모든 참조를 나열합니다.

    ```text
    $ git ls-remote http://www.kernel.org/pub/scm/git/git.git master seen rc
    5fe978a5381f1fbad26a80e682ddd2a401966740        refs/heads/master
    c781a84b5204fb294c9ccc79f8b3baceeb32c061        refs/heads/seen
    ```

- 지정한 와일드카드 패턴과 일치하는 태그만 나열합니다.

    ```text
    $ git ls-remote --tags http://www.kernel.org/pub/scm/git/git.git v\*
    485a869c64a68cc5795dd99689797c5900f4716d        refs/tags/v2.39.2
    cbf04937d5b9fcf0a76c28f69e6294e9e3ecd7e6        refs/tags/v2.39.2^{}
    d4ca2e3147b409459955613c152220f4db848ee1        refs/tags/v2.40.0
    73876f4861cd3d187a4682290ab75c9dccadbc56        refs/tags/v2.40.0^{}
    ```

## 함께 보기

[git-check-ref-format(1)](git-check-ref-format.md).

## GIT

[git(1)](git.md) 모음의 일부입니다.
