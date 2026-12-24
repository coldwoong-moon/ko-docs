<!-- 원문: https://git-scm.com/docs/gitmailmap | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitmailmap(5)

## 이름

gitmailmap - 작성자/커미터 이름과 이메일 주소 매핑

## 개요

$GIT_WORK_TREE/.mailmap

## 설명

저장소의 최상위에, 또는 `mailmap.file`이나 `mailmap.blob` 구성 옵션([git-config(1)](git-config.md) 참고)이 가리키는 위치에 `.mailmap` 파일이 있으면, 이 파일을 사용하여 작성자와 커미터의 이름과 이메일 주소를 정식 실명과 이메일 주소로 매핑합니다.

## 구문

*#* 문자는 줄 끝까지 이어지는 주석을 시작하며, 빈 줄은 무시됩니다.

간단한 형식에서 파일의 각 줄은 작성자의 정식 실명, 공백, 그리고 그 이름에 매핑할 커밋에 사용된 이메일 주소(*&lt;*와 *&gt;*로 감쌈)로 이루어집니다. 예를 들면 다음과 같습니다.

```text
Proper Name <commit@email.xx>
```

더 복잡한 형식은 다음과 같습니다.

```text
<proper@email.xx> <commit@email.xx>
```

위 형식은 mailmap이 커밋의 이메일 부분만 바꾸게 하며, 다음 형식도 있습니다.

```text
Proper Name <proper@email.xx> <commit@email.xx>
```

위 형식은 mailmap이 지정된 커밋 이메일 주소와 일치하는 커밋의 이름과 이메일을 모두 바꾸게 하며, 다음 형식도 있습니다.

```text
Proper Name <proper@email.xx> Commit Name <commit@email.xx>
```

위 형식은 mailmap이 지정된 커밋 이름과 이메일 주소 모두와 일치하는 커밋의 이름과 이메일을 모두 바꾸게 합니다.

이메일과 이름은 모두 대소문자를 구분하지 않고 비교합니다. 예를 들어 다음도 위의 *Commit Name &lt;commit@email.xx&gt;*와 일치합니다.

```text
Proper Name <proper@email.xx> CoMmIt NaMe <CoMmIt@EmAiL.xX>
```

## 참고

Git은 작업 트리의 `.mailmap` 파일에 접근할 때 심볼릭 링크를 따라가지 않습니다. 이렇게 하면 파일을 인덱스나 트리에서 접근할 때와 파일 시스템에서 접근할 때의 동작이 일관되게 유지됩니다.

## 예제

기록에 두 작성자 Jane과 Joe의 커밋이 있고, 이들의 이름이 저장소에 여러 형태로 나타난다고 합시다.

```text
Joe Developer <joe@example.com>
Joe R. Developer <joe@example.com>
Jane Doe <jane@example.com>
Jane Doe <jane@laptop.(none)>
Jane D. <jane@desktop.(none)>
```

이제 Joe는 가운데 이름의 머리글자를 사용하기를 원하고, Jane은 성을 전부 표기하기를 선호한다고 가정합니다. 이름을 바로잡는 `.mailmap` 파일은 다음과 같습니다.

```text
Joe R. Developer <joe@example.com>
Jane Doe <jane@example.com>
Jane Doe <jane@desktop.(none)>
```

이름만 바로잡으려면 `<jane@laptop.(none)>`에 대한 이름은 매핑할 필요가 없습니다. 그러나 명백히 잘못된 `<jane@laptop.(none)>`과 `<jane@desktop.(none)>` 이메일을 그대로 두는 것은 보통 원하는 바가 아닙니다. 이것까지 바로잡는 `.mailmap` 파일은 다음과 같습니다.

```text
Joe R. Developer <joe@example.com>
Jane Doe <jane@example.com> <jane@laptop.(none)>
Jane Doe <jane@example.com> <jane@desktop.(none)>
```

마지막으로 Joe와 Jane이 이름은 다르지만 이메일 주소를 공유했다고 합시다. 예를 들어 버그 보고 시스템이 생성한 다음 두 커밋이 기록에 있는 경우입니다. 즉, 기록에 이름이 다음과 같이 나타납니다.

```text
Joe <bugs@example.com>
Jane <bugs@example.com>
```

이런 경우까지 처리하는 전체 `.mailmap` 파일(위 예에 두 줄을 추가한 것)은 다음과 같습니다.

```text
Joe R. Developer <joe@example.com>
Jane Doe <jane@example.com> <jane@laptop.(none)>
Jane Doe <jane@example.com> <jane@desktop.(none)>
Joe R. Developer <joe@example.com> Joe <bugs@example.com>
Jane Doe <jane@example.com> Jane <bugs@example.com>
```

## 함께 보기

[git-check-mailmap(1)](git-check-mailmap.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
