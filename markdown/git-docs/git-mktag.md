<!-- 원문: https://git-scm.com/docs/git-mktag | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-mktag(1)

## 이름

git-mktag - 추가 유효성 검사를 거쳐 태그 객체 만들기

## 개요

```text
git mktag
```

## 설명

표준 입력에서 태그의 내용을 읽어 태그 객체를 만듭니다. 출력은 새 태그의 &lt;object&gt; 식별자입니다.

이 명령은 `-t tag -w --stdin`으로 호출한 [git-hash-object(1)](git-hash-object.md)와 거의 같습니다. 즉, 다음 두 명령은 모두 `my-tag`에 있는 태그를 만들고 기록합니다.

```text
git mktag <my-tag
git hash-object -t tag -w --stdin <my-tag
```

차이점은 태그가 [git-fsck(1)](git-fsck.md) 검사를 통과하지 못하면 mktag는 태그를 기록하기 전에 종료한다는 것입니다.

mktag가 수행하는 "fsck" 검사는 모든 `fsck.<msg-id>` 메시지를 경고에서 오류로 격상한다는 점에서 [git-fsck(1)](git-fsck.md)가 기본적으로 실행하는 검사보다 엄격합니다(따라서 예를 들어 "tagger" 줄이 없으면 오류입니다).

객체의 추가 헤더도 mktag에서는 오류이지만 [git-fsck(1)](git-fsck.md)에서는 무시됩니다. 이 추가 검사는 적절한 `fsck.<msg-id>` 변수를 설정하여 끌 수 있습니다.

```text
git -c fsck.extraHeaderEntry=ignore mktag <my-tag-with-headers
```

## 옵션

`--strict`

:   기본적으로 mktag는 [git-fsck(1)](git-fsck.md)의 `--strict` 모드에 해당하는 기능을 켭니다. 비활성화하려면 `--no-strict`를 사용합니다.

## 태그 형식

이 명령의 표준 입력에 전달할 태그 서명 파일은 매우 단순하고 고정된 형식입니다. 다음 네 줄이 나오고

```text
object <hash>
type <typename>
tag <tagname>
tagger <tagger>
```

그 뒤에 *선택적인* 자유 형식 메시지가 이어집니다(오래된 Git이 만든 일부 태그에는 `tagger` 줄이 없을 수 있습니다). 메시지가 있으면 빈 줄로 헤더와 구분합니다. 메시지 부분에는 Git 자체는 신경 쓰지 않지만 gpg로 확인할 수 있는 서명이 포함될 수 있습니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
