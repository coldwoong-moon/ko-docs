<!-- 원문: https://docs.python.org/3.15/howto/mro.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 파이썬 2.3 메서드 결정 순서

참고

이것은 공식 문서의 부록으로 제공되는 역사적인 문서입니다. 여기서 논의하는 메서드 결정 순서(Method Resolution Order)는 파이썬 2.3에서 *도입*되었지만, 파이썬 3을 포함한 이후 버전에서도 여전히 사용됩니다.

저자: [Michele Simionato](https://github.com/micheles).

**요약:**
  *이 문서는 파이썬 2.3에서 사용되는 C3 메서드 결정 순서를 이해하고 싶은 파이썬 프로그래머를 위한 것입니다. 초보자를 위한 것은 아니지만, 풀이가 있는 예제가 많아 상당히 교육적입니다. 같은 범위를 다루는 공개된 다른 문서를 알지 못하므로, 유용할 것입니다.*

면책 조항:

> *나는 이 문서를 파이썬 2.3 라이선스에 따라 파이썬 소프트웨어 재단에 기증합니다. 이런 상황에서 늘 그렇듯이, 독자에게 경고하건대 이어지는 내용은* 분명 *정확할 테지만, 어떠한 보증도 하지 않습니다. 스스로 위험을 감수하고 사용하십시오!*

감사의 말:

> *나에게 지지를 보내준 파이썬 메일링 리스트의 모든 분. 여러 부정확한 점을 지적하고 지역 우선순위에 관한 부분을 추가하게 해준 Paul Foley. reStructuredText 포매팅을 도와준 David Goodger. 편집을 도와준 David Mertz. 마지막으로, 이 문서를 공식 파이썬 2.3 홈페이지에 열정적으로 추가해준 귀도 반 로섬(Guido van Rossum).*

## 시작

> *Felix qui potuit rerum cognoscere causas* – 베르길리우스

모든 것은 Samuele Pedroni가 파이썬 개발 메일링 리스트에 올린 글에서 시작되었습니다 [[1]](#id4). 그 글에서, Samuele는 파이썬 2.2의 메서드 결정 순서가 단조적이지 않다는 것을 보이고 이를 C3 메서드 결정 순서로 대체할 것을 제안했습니다. 귀도는 그의 주장에 동의했고 그래서 이제 파이썬 2.3은 C3를 사용합니다. C3 메서드 자체는 Dylan을 연구하던 사람들이 발명한 것이고 Lisp 사용자를 위한 논문에 설명되어 있으므로 [[2]](#id5), 파이썬과는 아무런 관련이 없습니다. 이 글은 변경의 이유를 이해하고 싶은 파이썬 사용자를 위해 C3 알고리즘에 대한 (바라건대) 읽기 쉬운 논의를 제공합니다.

우선, 내가 말하려는 것은 파이썬 2.2에서 도입된 *새 스타일 클래스*에만 적용된다는 점을 지적하겠습니다: *고전 클래스*는 깊이 우선, 그다음 왼쪽에서 오른쪽이라는 예전 메서드 결정 순서를 유지합니다. 따라서, 고전 클래스를 사용하는 예전 코드가 망가지는 일은 없습니다; 그리고 원칙적으로는 파이썬 2.2의 새 스타일 클래스를 사용하는 코드가 망가질 수 있지만, 실제로는 C3 결정 순서가 파이썬 2.2의 메서드 결정 순서와 다른 경우가 매우 드물어 실제로 코드가 망가질 것으로 예상되지 않습니다. 그러므로:

> *겁먹지 마십시오!*

게다가, 다중 상속을 많이 사용하고 단순하지 않은 계층 구조를 가지고 있지 않은 한, C3 알고리즘을 이해할 필요가 없으며, 이 글을 쉽게 건너뛸 수 있습니다. 반면에, 다중 상속이 어떻게 작동하는지 정말로 알고 싶다면, 이 글은 여러분을 위한 것입니다. 좋은 소식은 여러분이 예상하는 만큼 복잡하지 않다는 것입니다.

몇 가지 기본적인 정의로 시작하겠습니다.

1. 복잡한 다중 상속 계층 구조에 있는 클래스 C가 주어졌을 때, 메서드가 재정의되는 순서를 지정하는 것, 즉 C의 조상들의 순서를 지정하는 것은 단순하지 않은 작업입니다.
2. 클래스 자신을 포함하여 클래스 C의 조상들을 가장 가까운 조상부터 가장 먼 조상까지 순서대로 나열한 목록을 C의 클래스 우선순위 목록 또는 *선형화(linearization)*라고 합니다.
3. *메서드 결정 순서*(MRO)는 선형화를 구성하는 규칙의 집합입니다. 파이썬 문헌에서는, “C의 MRO”라는 관용구가 클래스 C의 선형화와 동의어로도 사용됩니다.
4. 예를 들어, 단일 상속 계층 구조의 경우, C가 C1의 서브 클래스이고, C1이 C2의 서브 클래스이면, C의 선형화는 단순히 리스트 [C, C1 , C2]입니다. 그러나, 다중 상속 계층 구조에서는, *지역 우선순위*와 *단조성*을 존중하는 선형화를 구성하는 것이 더 어렵기 때문에, 선형화의 구성이 더 번거롭습니다.
5. 지역 우선순위는 나중에 논의하겠지만, 단조성의 정의는 여기서 제시할 수 있습니다. 다음이 참일 때 MRO는 단조적입니다: *C의 선형화에서 C1이 C2보다 앞서면, C의 모든 서브 클래스의 선형화에서도 C1이 C2보다 앞섭니다*. 그렇지 않으면, 새 클래스를 파생시키는 무해한 연산이 메서드의 결정 순서를 바꾸어, 잠재적으로 매우 미묘한 버그를 일으킬 수 있습니다. 이런 일이 일어나는 예는 나중에 보여주겠습니다.
6. 모든 클래스가 선형화를 허용하는 것은 아닙니다. 복잡한 계층 구조에서는, 선형화가 원하는 모든 속성을 존중하도록 클래스를 파생시키는 것이 불가능한 경우가 있습니다.

여기서 이러한 상황의 예를 들겠습니다. 다음 계층 구조를 생각해봅시다

```python
>>> O = object
>>> class X(O): pass
>>> class Y(O): pass
>>> class A(X,Y): pass
>>> class B(Y,X): pass
```

이는 다음 상속 그래프로 나타낼 수 있습니다. 여기서 새 스타일 클래스의 모든 계층 구조의 시작점인 `object` 클래스를 O로 표시했습니다:

> ```text
> -----------
> |           |
> |    O      |
> |  /   \    |
>  - X    Y  /
>    |  / | /
>    | /  |/
>    A    B
>    \   /
>      ?
> ```

이 경우, A와 B로부터 새 클래스 C를 파생시킬 수 없습니다. A에서는 X가 Y보다 앞서지만, B에서는 Y가 X보다 앞서므로, C에서 메서드 결정 순서가 모호해지기 때문입니다.

파이썬 2.3은 이 상황에서 예외(TypeError: MRO conflict among bases Y, X)를 발생시켜 순진한 프로그래머가 모호한 계층 구조를 만드는 것을 금지합니다. 반면 파이썬 2.2는 예외를 발생시키지 않고, *임시방편적인* 순서(이 경우 CABXYO)를 선택합니다.

## C3 메서드 결정 순서

이어지는 논의에 유용할 몇 가지 간단한 표기법을 소개하겠습니다. 다음 줄임 표기법을 사용하여:

```python
C1 C2 ... CN
```

클래스의 리스트 [C1, C2, … , CN]을 나타내겠습니다.

리스트의 *머리(head)*는 첫 번째 요소입니다:

```python
head = C1
```

반면 *꼬리(tail)*는 리스트의 나머지입니다:

```python
tail = C2 ... CN.
```

또한 다음 표기법을 사용하여:

```python
C + (C1 C2 ... CN) = C C1 C2 ... CN
```

리스트의 합 [C] + [C1, C2, … ,CN]을 나타내겠습니다.

이제 파이썬 2.3에서 MRO가 작동하는 방식을 설명할 수 있습니다.

다중 상속 계층 구조에 있는 클래스 C를 생각해봅시다. C는 베이스 클래스 B1, B2, … , BN에서 상속합니다. 클래스 C의 선형화 L[C]를 계산하려고 합니다. 규칙은 다음과 같습니다:

> *C의 선형화는 C와, 부모들의 선형화와 부모들의 리스트의 병합을 더한 것입니다.*

기호 표기법으로는:

```python
L[C(B1 ... BN)] = C + merge(L[B1] ... L[BN], B1 ... BN)
```

특히, C가 부모가 없는 `object` 클래스이면, 선형화는 자명합니다:

```python
L[object] = object.
```

그러나, 일반적으로는 다음 처방에 따라 병합을 계산해야 합니다:

> *첫 번째 리스트의 머리, 즉 L[B1][0]을 취합니다; 이 머리가 다른 어떤 리스트의 꼬리에도 없으면, C의 선형화에 추가하고 병합 중인 리스트들에서 제거합니다. 그렇지 않으면 다음 리스트의 머리를 보고, 좋은 머리이면 그것을 취합니다. 그런 다음 모든 클래스가 제거되거나 좋은 머리를 찾을 수 없을 때까지 이 연산을 반복합니다. 후자의 경우, 병합을 구성할 수 없으며, 파이썬 2.3은 클래스 C를 만들기를 거부하고 예외를 발생시킵니다.*

이 처방은 순서를 보존할 수 있다면 병합 연산이 순서를 *보존*하도록 보장합니다. 반면에, (위에서 논의한 심각한 순서 불일치의 예에서처럼) 순서를 보존할 수 없으면 병합을 계산할 수 없습니다.

C에 부모가 하나만 있으면(단일 상속) 병합의 계산은 자명합니다; 이 경우:

```python
L[C(B)] = C + merge(L[B],B) = C + L[B]
```

그러나, 다중 상속의 경우에는 더 번거로우며 몇 가지 예제 없이 규칙을 이해할 수 있을 거라고는 기대하지 않습니다 ;-)

## 예

첫 번째 예제. 다음 계층 구조를 생각해봅시다:

```python
>>> O = object
>>> class F(O): pass
>>> class E(O): pass
>>> class D(O): pass
>>> class C(D,F): pass
>>> class B(D,E): pass
>>> class A(B,C): pass
```

이 경우 상속 그래프는 다음과 같이 그릴 수 있습니다:

> ```text
> 6
>                          ---
> Level 3                 | O |                  (more general)
>                       /  ---  \
>                      /    |    \                      |
>                     /     |     \                     |
>                    /      |      \                    |
>                   ---    ---    ---                   |
> Level 2        3 | D | 4| E |  | F | 5                |
>                   ---    ---    ---                   |
>                    \  \ _ /       |                   |
>                     \    / \ _    |                   |
>                      \  /      \  |                   |
>                       ---      ---                    |
> Level 1            1 | B |    | C | 2                 |
>                       ---      ---                    |
>                         \      /                      |
>                          \    /                      \ /
>                            ---
> Level 0                 0 | A |                (more specialized)
>                            ---
> ```

O, D, E 및 F의 선형화는 자명합니다:

```python
L[O] = O
L[D] = D O
L[E] = E O
L[F] = F O
```

B의 선형화는 다음과 같이 계산할 수 있습니다:

```python
L[B] = B + merge(DO, EO, DE)
```

D가 좋은 머리임을 알 수 있으므로, 그것을 취하면 `merge(O,EO,E)`를 계산하는 것으로 줄어듭니다. 이제 O는 시퀀스 EO의 꼬리에 있으므로, 좋은 머리가 아닙니다. 이 경우 규칙에 따르면 다음 시퀀스로 건너뛰어야 합니다. 그러면 E가 좋은 머리임을 알 수 있습니다; 그것을 취하면 `merge(O,O)`를 계산하는 것으로 줄어들고, 이는 O가 됩니다. 따라서:

```python
L[B] =  B D E O
```

같은 절차를 사용하면 다음을 알 수 있습니다:

```python
L[C] = C + merge(DO,FO,DF)
     = C + D + merge(O,FO,F)
     = C + D + F + merge(O,O)
     = C D F O
```

이제 다음을 계산할 수 있습니다:

```python
L[A] = A + merge(BDEO,CDFO,BC)
     = A + B + merge(DEO,CDFO,C)
     = A + B + C + merge(DEO,DFO)
     = A + B + C + D + merge(EO,FO)
     = A + B + C + D + E + merge(O,FO)
     = A + B + C + D + E + F + merge(O,O)
     = A B C D E F O
```

이 예에서, 선형화는 더 낮은 수준(즉 더 특수화된 클래스)이 더 높은 우선순위를 갖는다는 의미에서, 상속 수준에 따라 꽤 멋지게 정렬되어 있습니다 (상속 그래프를 참조하세요). 그러나, 이것이 일반적인 경우는 아닙니다.

두 번째 예제의 선형화를 계산하는 것은 독자를 위한 연습 문제로 남겨둡니다:

```python
>>> O = object
>>> class F(O): pass
>>> class E(O): pass
>>> class D(O): pass
>>> class C(D,F): pass
>>> class B(E,D): pass
>>> class A(B,C): pass
```

이전 예제와의 유일한 차이점은 B(D,E) –> B(E,D)로 바뀐 것입니다; 그러나 이런 작은 수정조차도 계층 구조의 순서를 완전히 바꿉니다:

> ```text
> 6
>                           ---
> Level 3                  | O |
>                        /  ---  \
>                       /    |    \
>                      /     |     \
>                     /      |      \
>                   ---     ---    ---
> Level 2        2 | E | 4 | D |  | F | 5
>                   ---     ---    ---
>                    \      / \     /
>                     \    /   \   /
>                      \  /     \ /
>                       ---     ---
> Level 1            1 | B |   | C | 3
>                       ---     ---
>                        \       /
>                         \     /
>                           ---
> Level 0                0 | A |
>                           ---
> ```

계층 구조의 두 번째 수준에 있는 클래스 E가 계층 구조의 첫 번째 수준에 있는 클래스 C보다 앞선다는 점, 즉 E가 더 높은 수준에 있음에도 C보다 더 특수화되었다는 점에 주목하십시오.

게으른 프로그래머는 파이썬 2.2에서 직접 MRO를 얻을 수 있습니다. 이 경우에는 파이썬 2.3의 선형화와 일치하기 때문입니다. 클래스 A의 [`mro()`](../reference/datamodel.md#type.mro "type.mro") 메서드를 호출하기만 하면 됩니다:

```python
>>> A.mro()
[<class 'A'>, <class 'B'>, <class 'E'>,
<class 'C'>, <class 'D'>, <class 'F'>,
<class 'object'>]
```

마지막으로, 심각한 순서 불일치가 있는 첫 번째 섹션에서 논의한 예제를 생각해 보겠습니다. 이 경우, O, X, Y, A 및 B의 선형화를 계산하는 것은 간단합니다:

> ```text
> L[O] = O
> L[X] = X O
> L[Y] = Y O
> L[A] = A X Y O
> L[B] = B Y X O
> ```

그러나, A와 B에서 상속하는 클래스 C의 선형화는 계산할 수 없습니다:

```python
L[C] = C + merge(AXYO, BYXO, AB)
     = C + A + merge(XYO, BYXO, B)
     = C + A + B + merge(XYO, YXO)
```

이 시점에서 X는 YXO의 꼬리에 있고 Y는 XYO의 꼬리에 있으므로 리스트 XYO와 YXO를 병합할 수 없습니다: 따라서 좋은 머리가 없고 C3 알고리즘은 중단됩니다. 파이썬 2.3은 에러를 발생시키고 클래스 C를 만들기를 거부합니다.

## 나쁜 메서드 결정 순서

MRO가 지역 우선순위와 단조성과 같은 근본적인 속성을 깨뜨리면 *나쁜* 것입니다. 이 섹션에서는, 고전 클래스의 MRO와 파이썬 2.2의 새 스타일 클래스의 MRO가 모두 나쁘다는 것을 보여주겠습니다.

지역 우선순위부터 시작하는 것이 더 쉽습니다. 다음 예제를 생각해봅시다:

```python
>>> F=type('Food',(),{'remember2buy':'spam'})
>>> E=type('Eggs',(F,),{'remember2buy':'eggs'})
>>> G=type('GoodFood',(F,E),{}) # under Python 2.3 this is an error!
```

상속 다이어그램은 다음과 같습니다

> ```text
> O
>              |
> (buy spam)   F
>              | \
>              | E   (buy eggs)
>              | /
>              G
>
>       (buy eggs or spam ?)
> ```

클래스 G가 F와 E에서 상속하고, F가 E *앞에* 있음을 알 수 있습니다: 따라서 어트리뷰트 *G.remember2buy*가 *E.remember2buy*가 아니라 *F.remember2buy*에서 상속될 것으로 기대합니다: 그럼에도 불구하고 파이썬 2.2의 결과는 다음과 같습니다

```python
>>> G.remember2buy
'eggs'
```

지역 우선순위 목록, 즉 G의 부모 목록의 순서가 파이썬 2.2의 G의 선형화에서 보존되지 않으므로 이는 지역 우선순위를 깨뜨리는 것입니다:

```python
L[G,P22]= G E F object   # F가 E *뒤에* 옵니다
```

파이썬 2.2의 선형화에서 F가 E 뒤에 오는 이유는 F가 E의 슈퍼 클래스여서 F가 E보다 덜 특수화되었기 때문이라고 주장할 수도 있습니다; 그럼에도 불구하고 지역 우선순위를 깨뜨리는 것은 매우 직관적이지 않고 에러가 발생하기 쉽습니다. 이는 이전 스타일 클래스와 다르기 때문에 특히 그렇습니다:

```python
>>> class F: remember2buy='spam'
>>> class E(F): remember2buy='eggs'
>>> class G(F,E): pass
>>> G.remember2buy
'spam'
```

이 경우 MRO는 GFEF이고 지역 우선순위가 보존됩니다.

일반적인 규칙으로, 앞의 예와 같은 계층 구조는 피해야 합니다. F가 E를 재정의해야 하는지 아니면 그 반대인지 불분명하기 때문입니다. 파이썬 2.3은 클래스 G를 생성할 때 예외를 발생시킴으로써 모호함을 해결하고, 프로그래머가 모호한 계층 구조를 만드는 것을 효과적으로 막습니다. 그 이유는 다음 병합을:

```python
merge(FO,EFO,FE)
```

계산할 수 없어 C3 알고리즘이 실패하기 때문입니다. F는 EFO의 꼬리에 있고 E는 FE의 꼬리에 있기 때문입니다.

진정한 해결책은 모호하지 않은 계층 구조를 설계하는 것, 즉 G를 F와 E가 아니라 E와 F(더 구체적인 것을 먼저)로부터 파생시키는 것입니다; 이 경우 MRO는 의심의 여지 없이 GEF입니다.

> ```text
> O
>            |
>            F (spam)
>          / |
> (eggs)   E |
>          \ |
>            G
>              (eggs, no doubt)
> ```

파이썬 2.3은 프로그래머가 좋은 계층 구조(또는 적어도 에러가 덜 발생하는 계층 구조)를 작성하도록 강제합니다.

관련하여, 파이썬 2.3 알고리즘은 부모 목록에 클래스가 중복되는 것과 같은 명백한 실수를 인식할 만큼 똑똑하다는 점을 지적하겠습니다:

```python
>>> class A(object): pass
>>> class C(A,A): pass # error
Traceback (most recent call last):
  File "<stdin>", line 1, in ?
TypeError: duplicate base class A
```

이 상황에서 파이썬 2.2는 (고전 클래스와 새 스타일 클래스 모두에 대해) 아무런 예외도 발생시키지 않습니다.

마지막으로, 이 예제에서 배운 두 가지 교훈을 지적하고 싶습니다:

1. 이름에도 불구하고, MRO는 메서드뿐만 아니라 어트리뷰트의 결정 순서도 결정합니다;
2. 파이썬 사용자의 기본 음식은 스팸입니다! (하지만 이미 알고 계셨겠지요 ;-)

지역 우선순위 문제를 논의했으니, 이제 단조성 문제를 생각해 보겠습니다. 내 목표는 고전 클래스의 MRO도 파이썬 2.2 새 스타일 클래스의 MRO도 단조적이지 않다는 것을 보여주는 것입니다.

고전 클래스의 MRO가 단조적이지 않음을 증명하는 것은 꽤 간단합니다. 다이아몬드 다이어그램을 보는 것으로 충분합니다:

> ```text
> C
>   / \
>  /   \
> A     B
>  \   /
>   \ /
>    D
> ```

비일관성을 쉽게 알아볼 수 있습니다:

```python
L[B,P21] = B C        # B precedes C : B's methods win
L[D,P21] = D A C B C  # B follows C  : C's methods win!
```

반면에, 파이썬 2.2와 2.3의 MRO에는 문제가 없으며, 둘 다 다음과 같은 결과를 줍니다:

```python
L[D] = D A B C
```

귀도는 그의 에세이 [[3]](#id6) 에서, 고전 클래스에서는 일반적으로 다이아몬드를 피할 수 있으므로, 고전 MRO가 실제로는 그렇게 나쁘지 않다고 지적합니다. 그러나 모든 새 스타일 클래스는 `object`에서 상속하므로, 다이아몬드를 피할 수 없고 모든 다중 상속 그래프에서 비일관성이 나타납니다.

파이썬 2.2의 MRO는 단조성을 깨뜨리는 것을 어렵게 하지만, 불가능하게 하지는 않습니다. 원래 Samuele Pedroni가 제공한 다음 예제는 파이썬 2.2의 MRO가 단조적이지 않음을 보여줍니다:

```python
>>> class A(object): pass
>>> class B(object): pass
>>> class C(object): pass
>>> class D(object): pass
>>> class E(object): pass
>>> class K1(A,B,C): pass
>>> class K2(D,B,E): pass
>>> class K3(D,A):   pass
>>> class Z(K1,K2,K3): pass
```

다음은 C3 MRO에 따른 선형화입니다 (독자는 연습 삼아 이 선형화들을 검증하고 상속 다이어그램을 그려봐야 합니다 ;-)

```python
L[A] = A O
L[B] = B O
L[C] = C O
L[D] = D O
L[E] = E O
L[K1]= K1 A B C O
L[K2]= K2 D B E O
L[K3]= K3 D A O
L[Z] = Z K1 K2 K3 D A B C E O
```

파이썬 2.2는 A, B, C, D, E, K1, K2 및 K3에 대해서는 정확히 같은 선형화를 제공하지만, Z에 대해서는 다른 선형화를 제공합니다:

```python
L[Z,P22] = Z K1 K3 A K2 D B C E O
```

A가 D보다 앞에 오지만 K3의 선형화에서는 A가 D *뒤에* 오므로, 이 선형화는 분명히 *잘못되었습니다*. 다시 말해, K3에서는 D에서 파생된 메서드가 A에서 파생된 메서드를 재정의하지만, 여전히 K3의 서브 클래스인 Z에서는 A에서 파생된 메서드가 D에서 파생된 메서드를 재정의합니다! 이는 단조성을 위반하는 것입니다. 게다가, 클래스 Z의 지역 우선순위 목록은 [K1, K2, K3](K2가 K3보다 앞섭니다)인 반면, Z의 선형화에서는 K2가 K3 *뒤에* 오므로, 파이썬 2.2의 Z의 선형화는 지역 우선순위와도 일관되지 않습니다. 이러한 문제들은 왜 2.2 규칙이 버려지고 C3 규칙이 채택되었는지를 설명합니다.

## 끝

이 섹션은 앞의 모든 섹션을 건너뛰고 곧바로 끝으로 넘어온 성급한 독자를 위한 것입니다. 이 섹션은 머리를 쓰고 싶지 않았던 게으른 프로그래머를 위한 것이기도 합니다. 마지막으로, 어느 정도 오만함을 지닌 프로그래머를 위한 것이기도 합니다. 그렇지 않다면 다중 상속 계층 구조에서의 C3 메서드 결정 순서에 관한 글을 읽고 있지 않을 테니까요 ;-) 이 세 가지 미덕을 (따로가 *아니라*) 모두 함께 지닌다면 상을 받을 만합니다: 상품은 머리를 다칠 위험 없이 2.3 MRO를 계산할 수 있게 해주는 짧은 파이썬 2.2 스크립트입니다. 이 글에서 논의한 다양한 예제를 가지고 놀아보려면 마지막 줄을 바꾸기만 하면 됩니다.:

```python
#<mro.py>

"""C3 algorithm by Samuele Pedroni (with readability enhanced by me)."""

class __metaclass__(type):
    "All classes are metamagically modified to be nicely printed"
    __repr__ = lambda cls: cls.__name__

class ex_2:
    "Serious order disagreement" #From Guido
    class O: pass
    class X(O): pass
    class Y(O): pass
    class A(X,Y): pass
    class B(Y,X): pass
    try:
        class Z(A,B): pass #creates Z(A,B) in Python 2.2
    except TypeError:
        pass # Z(A,B) cannot be created in Python 2.3

class ex_5:
    "My first example"
    class O: pass
    class F(O): pass
    class E(O): pass
    class D(O): pass
    class C(D,F): pass
    class B(D,E): pass
    class A(B,C): pass

class ex_6:
    "My second example"
    class O: pass
    class F(O): pass
    class E(O): pass
    class D(O): pass
    class C(D,F): pass
    class B(E,D): pass
    class A(B,C): pass

class ex_9:
    "Difference between Python 2.2 MRO and C3" #From Samuele
    class O: pass
    class A(O): pass
    class B(O): pass
    class C(O): pass
    class D(O): pass
    class E(O): pass
    class K1(A,B,C): pass
    class K2(D,B,E): pass
    class K3(D,A): pass
    class Z(K1,K2,K3): pass

def merge(seqs):
    print '\n\nCPL[%s]=%s' % (seqs[0][0],seqs),
    res = []; i=0
    while 1:
      nonemptyseqs=[seq for seq in seqs if seq]
      if not nonemptyseqs: return res
      i+=1; print '\n',i,'round: candidates...',
      for seq in nonemptyseqs: # find merge candidates among seq heads
          cand = seq[0]; print ' ',cand,
          nothead=[s for s in nonemptyseqs if cand in s[1:]]
          if nothead: cand=None #reject candidate
          else: break
      if not cand: raise "Inconsistent hierarchy"
      res.append(cand)
      for seq in nonemptyseqs: # remove cand
          if seq[0] == cand: del seq[0]

def mro(C):
    "Compute the class precedence list (mro) according to C3"
    return merge([[C]]+map(mro,C.__bases__)+[list(C.__bases__)])

def print_mro(C):
    print '\nMRO[%s]=%s' % (C,mro(C))
    print '\nP22 MRO[%s]=%s' % (C,C.mro())

print_mro(ex_9.Z)

#</mro.py>
```

이게 전부입니다, 여러분,

> 즐기십시오!

## 자료

[[1](#id1)]

Samuele Pedroni가 시작한 python-dev의 스레드: <https://mail.python.org/pipermail/python-dev/2002-October/029035.html>

[[2](#id2)]

논문 *A Monotonic Superclass Linearization for Dylan*: <https://doi.org/10.1145/236337.236343>

[[3](#id3)]

귀도 반 로섬의 에세이, *Unifying types and classes in Python 2.2*: <https://web.archive.org/web/20140210194412/http://www.python.org/download/releases/2.2.2/descrintro>
