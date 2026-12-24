<!-- 원문: https://git-scm.com/docs/gitformat-signature | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitformat-signature(5)

## 이름

gitformat-signature - Git 암호화 서명 형식

## 개요

```text
<[tag|commit] object header(s)>
<over-the-wire protocol>
```

## 설명

Git은 여러 곳에서 암호화 서명을 사용하며, 현재는 객체(태그, 커밋, mergetag)와 트랜잭션(푸시)에 사용합니다. 모든 경우에 객체나 트랜잭션을 만들려는 명령은 거기에서 페이로드를 결정하고, 외부 프로그램을 호출하여 그 페이로드에 대한 분리된 서명(detached signature)을 얻은 다음(PGP 서명의 경우 `gpg -bsa`), 서명을 객체나 트랜잭션에 포함합니다.

서명은 "ASCII Armor" 헤더 줄로 시작하고 꼬리 줄로 끝나며, 이 줄들은 서명 유형(`gpg.format`으로 선택함, [git-config(1)](git-config.md) 참고)에 따라 다릅니다. `gpg.format` 값별로는 다음과 같습니다.

`gpg` (PGP)

:   `-----BEGIN PGP SIGNATURE-----`와 `-----END PGP SIGNATURE-----`. 또는 gpg가 RFC1991 서명을 만들도록 지정된 경우 `-----BEGIN PGP MESSAGE-----`와 `-----END PGP MESSAGE-----`

`ssh` (SSH)

:   `-----BEGIN SSH SIGNATURE-----`와 `-----END SSH SIGNATURE-----`

`x509 (X.509)`

:   `-----BEGIN SIGNED MESSAGE-----`와 `-----END SIGNED MESSAGE-----`

서명은 일반 페이로드의 일부로 나타나기도 하고(예: 서명된 태그에는 서명이 적용되는 페이로드 뒤에 서명 블록이 덧붙음), 객체 헤더의 값으로 나타나기도 합니다(예: 서명된 태그를 병합한 병합 커밋은 "mergetag" 헤더에 태그 내용 전체를 가짐). 후자의 경우 객체 헤더에 대한 일반적인 여러 줄 형식 규칙이 적용됩니다. 즉, 두 번째 줄부터는 앞줄에서 이어지는 줄임을 나타내기 위해 앞에 SP가 붙습니다.

이는 원래 비어 있던 줄에도 마찬가지입니다. 다음 예에서는 공백 문자로 끝나는 줄의 끝을 `$` 기호로 표시했습니다. 이 예를 직접 재현하려는 경우 잘라내어 붙여넣지 마세요. 이 기호는 주로 일부 줄 끝에 있는 추가 공백을 강조하기 위한 것입니다.

서명되는 페이로드와 서명을 포함하는 방식은 객체 또는 트랜잭션의 유형에 따라 다릅니다.

## 태그 서명

- 만드는 방법: `git tag -s`
- 페이로드: 주석이 달린 태그 객체
- 포함 방식: 서명되지 않은 태그 객체에 서명을 덧붙임
- 예: 제목이 `signed tag`인 태그 `signedtag`

```text
object 04b871796dc0420f8e7561a895b52484b701d51a
type commit
tag signedtag
tagger C O Mitter <committer@example.com> 1465981006 +0000

signed tag

signed tag message body
-----BEGIN PGP SIGNATURE-----
Version: GnuPG v1

iQEcBAABAgAGBQJXYRhOAAoJEGEJLoW3InGJklkIAIcnhL7RwEb/+QeX9enkXhxn
rxfdqrvWd1K80sl2TOt8Bg/NYwrUBw/RWJ+sg/hhHp4WtvE1HDGHlkEz3y11Lkuh
8tSxS3qKTxXUGozyPGuE90sJfExhZlW4knIQ1wt/yWqM+33E9pN4hzPqLwyrdods
q8FWEqPPUbSJXoMbRPw04S5jrLtZSsUWbRYjmJCHzlhSfFWW4eFd37uquIaLUBS0
rkC3Jrx7420jkIpgFcTI2s60uhSQLzgcCwdA2ukSYIRnjg/zDkj8+3h/GaROJ72x
lZyI6HWixKJkWw8lE9aAOD9TmTW9sFJwcVAzmAuFX2kUreDUKMZduGcoRYGpD7E=
=jpXa
-----END PGP SIGNATURE-----
```

- 검증 방법: `git verify-tag [-v]` 또는 `git tag -v`

```text
gpg: Signature made Wed Jun 15 10:56:46 2016 CEST using RSA key ID B7227189
gpg: Good signature from "Eris Discordia <discord@example.net>"
gpg: WARNING: This key is not certified with a trusted signature!
gpg:          There is no indication that the signature belongs to the owner.
Primary key fingerprint: D4BE 2231 1AD3 131E 5EDA  29A4 6109 2E85 B722 7189
object 04b871796dc0420f8e7561a895b52484b701d51a
type commit
tag signedtag
tagger C O Mitter <committer@example.com> 1465981006 +0000

signed tag

signed tag message body
```

## 커밋 서명

- 만드는 방법: `git commit -S`
- 페이로드: 커밋 객체
- 포함 방식: 헤더 항목 `gpgsig`(내용 앞에 공백이 붙음)
- 예: 제목이 `signed commit`인 커밋

```text
tree eebfed94e75e7760540d1485c740902590a00332
parent 04b871796dc0420f8e7561a895b52484b701d51a
author A U Thor <author@example.com> 1465981137 +0000
committer C O Mitter <committer@example.com> 1465981137 +0000
gpgsig -----BEGIN PGP SIGNATURE-----
 Version: GnuPG v1
 $
 iQEcBAABAgAGBQJXYRjRAAoJEGEJLoW3InGJ3IwIAIY4SA6GxY3BjL60YyvsJPh/
 HRCJwH+w7wt3Yc/9/bW2F+gF72kdHOOs2jfv+OZhq0q4OAN6fvVSczISY/82LpS7
 DVdMQj2/YcHDT4xrDNBnXnviDO9G7am/9OE77kEbXrp7QPxvhjkicHNwy2rEflAA
 zn075rtEERDHr8nRYiDh8eVrefSO7D+bdQ7gv+7GsYMsd2auJWi1dHOSfTr9HIF4
 HJhWXT9d2f8W+diRYXGh4X0wYiGg6na/soXc+vdtDYBzIxanRqjg8jCAeo1eOTk1
 EdTwhcTZlI0x5pvJ3H0+4hA2jtldVtmPM4OTB0cTrEWBad7XV6YgiyuII73Ve3I=
 =jKHM
 -----END PGP SIGNATURE-----

signed commit

signed commit message body
```

- 검증 방법: `git verify-commit [-v]` (또는 `git show --show-signature`)

```text
gpg: Signature made Wed Jun 15 10:58:57 2016 CEST using RSA key ID B7227189
gpg: Good signature from "Eris Discordia <discord@example.net>"
gpg: WARNING: This key is not certified with a trusted signature!
gpg:          There is no indication that the signature belongs to the owner.
Primary key fingerprint: D4BE 2231 1AD3 131E 5EDA  29A4 6109 2E85 B722 7189
tree eebfed94e75e7760540d1485c740902590a00332
parent 04b871796dc0420f8e7561a895b52484b701d51a
author A U Thor <author@example.com> 1465981137 +0000
committer C O Mitter <committer@example.com> 1465981137 +0000

signed commit

signed commit message body
```

## Mergetag 서명

- 만드는 방법: 서명된 태그에 대한 `git merge`
- 페이로드/포함 방식: 서명된 태그 객체 전체가 헤더 항목 `mergetag`로 (병합) 커밋 객체에 포함됨
- 예: 위의 서명된 태그 `signedtag`의 병합

```text
tree c7b1cff039a93f3600a1d18b82d26688668c7dea
parent c33429be94b5f2d3ee9b0adad223f877f174b05d
parent 04b871796dc0420f8e7561a895b52484b701d51a
author A U Thor <author@example.com> 1465982009 +0000
committer C O Mitter <committer@example.com> 1465982009 +0000
mergetag object 04b871796dc0420f8e7561a895b52484b701d51a
 type commit
 tag signedtag
 tagger C O Mitter <committer@example.com> 1465981006 +0000
 $
 signed tag
 $
 signed tag message body
 -----BEGIN PGP SIGNATURE-----
 Version: GnuPG v1
 $
 iQEcBAABAgAGBQJXYRhOAAoJEGEJLoW3InGJklkIAIcnhL7RwEb/+QeX9enkXhxn
 rxfdqrvWd1K80sl2TOt8Bg/NYwrUBw/RWJ+sg/hhHp4WtvE1HDGHlkEz3y11Lkuh
 8tSxS3qKTxXUGozyPGuE90sJfExhZlW4knIQ1wt/yWqM+33E9pN4hzPqLwyrdods
 q8FWEqPPUbSJXoMbRPw04S5jrLtZSsUWbRYjmJCHzlhSfFWW4eFd37uquIaLUBS0
 rkC3Jrx7420jkIpgFcTI2s60uhSQLzgcCwdA2ukSYIRnjg/zDkj8+3h/GaROJ72x
 lZyI6HWixKJkWw8lE9aAOD9TmTW9sFJwcVAzmAuFX2kUreDUKMZduGcoRYGpD7E=
 =jpXa
 -----END PGP SIGNATURE-----

Merge tag 'signedtag' into downstream

signed tag

signed tag message body

# gpg: Signature made Wed Jun 15 08:56:46 2016 UTC using RSA key ID B7227189
# gpg: Good signature from "Eris Discordia <discord@example.net>"
# gpg: WARNING: This key is not certified with a trusted signature!
# gpg:          There is no indication that the signature belongs to the owner.
# Primary key fingerprint: D4BE 2231 1AD3 131E 5EDA  29A4 6109 2E85 B722 7189
```

- 검증 방법: 검증 결과는 기본적으로 병합 커밋 메시지에 포함되며, 그 대신 `git show --show-signature`를 사용할 수도 있음:

```text
commit 9863f0c76ff78712b6800e199a46aa56afbcbd49
merged tag 'signedtag'
gpg: Signature made Wed Jun 15 10:56:46 2016 CEST using RSA key ID B7227189
gpg: Good signature from "Eris Discordia <discord@example.net>"
gpg: WARNING: This key is not certified with a trusted signature!
gpg:          There is no indication that the signature belongs to the owner.
Primary key fingerprint: D4BE 2231 1AD3 131E 5EDA  29A4 6109 2E85 B722 7189
Merge: c33429b 04b8717
Author: A U Thor <author@example.com>
Date:   Wed Jun 15 09:13:29 2016 +0000

    Merge tag 'signedtag' into downstream

    signed tag

    signed tag message body

    # gpg: Signature made Wed Jun 15 08:56:46 2016 UTC using RSA key ID B7227189
    # gpg: Good signature from "Eris Discordia <discord@example.net>"
    # gpg: WARNING: This key is not certified with a trusted signature!
    # gpg:          There is no indication that the signature belongs to the owner.
    # Primary key fingerprint: D4BE 2231 1AD3 131E 5EDA  29A4 6109 2E85 B722 7189
```

## GIT

[git(1)](git.md) 모음의 일부입니다.
