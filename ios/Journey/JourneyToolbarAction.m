#import <React/RCTViewManager.h>
#import <React/UIView+React.h>
#import <UIKit/UIKit.h>

@interface JourneyToolbarAction : UIView
@property (nonatomic, copy) RCTDirectEventBlock onAction;
@property (nonatomic, copy) NSString *symbolName;
@property (nonatomic, copy) NSString *label;
@property (nonatomic, strong) UIColor *glassColor;
@property (nonatomic, assign) BOOL active;
@property (nonatomic, copy) NSString *headerLabel;
@property (nonatomic, copy) NSString *headerSymbolName;
@property (nonatomic, copy) RCTDirectEventBlock onHeaderAction;
@property (nonatomic, copy) RCTDirectEventBlock onHeaderActionHidden;
@property (nonatomic, assign) BOOL popRequested;
@end

@implementation JourneyToolbarAction {
  __weak UIViewController *_screen;
  __weak UINavigationController *_navigation;
  UIBarButtonItem *_item;
  UIBarButtonItem *_headerItem;
  BOOL _waitingForTransition;
  BOOL _hidingHeaderItem;
}

- (void)didMoveToWindow
{
  [super didMoveToWindow];
  if (!self.window && [_screen.toolbarItems containsObject:_item]) {
    _screen.toolbarItems = nil;
  }
  if (!self.window) [self setHeaderItemVisible:NO animated:NO];
  [self updateToolbar];
}

- (void)didSetProps:(NSArray<NSString *> *)changedProps
{
  [self updateToolbar];
}

- (UIBarButtonItem *)makeItemWithAction:(SEL)action
{
  UIBarButtonItem *item = [[UIBarButtonItem alloc] initWithImage:nil
                                                          style:UIBarButtonItemStylePlain
                                                         target:self
                                                         action:action];
  if (@available(iOS 26.0, *)) item.style = UIBarButtonItemStyleProminent;
  return item;
}

- (void)setHeaderItemVisible:(BOOL)visible animated:(BOOL)animated
{
  if (!_headerItem) return;
  UINavigationItem *header = _screen.navigationItem;
  NSArray<UIBarButtonItem *> *items = header.rightBarButtonItems ?: @[];
  if ([items containsObject:_headerItem] == visible) return;
  NSMutableArray<UIBarButtonItem *> *updated = [items mutableCopy];
  if (visible) [updated addObject:_headerItem];
  else [updated removeObject:_headerItem];
  [header setRightBarButtonItems:updated animated:animated];
}

- (void)updateToolbar
{
  if (self.window) {
    UIViewController *screen = self.reactViewController;
    if (screen.navigationController) {
      _screen = screen;
      _navigation = screen.navigationController;
      if (!_item) _item = [self makeItemWithAction:@selector(press)];
      _item.image = [UIImage systemImageNamed:self.symbolName ?: @""];
      _item.accessibilityLabel = self.label;
      _item.tintColor = self.glassColor;
      if (self.active && ![_screen.toolbarItems containsObject:_item]) {
        _screen.toolbarItems = @[[UIBarButtonItem flexibleSpaceItem], _item];
      }
    }
  }

  __weak UINavigationController *navigation = _navigation;
  __weak JourneyToolbarAction *weakSelf = self;
  dispatch_async(dispatch_get_main_queue(), ^{
    UINavigationController *controller = navigation;
    [weakSelf updateHeaderItem];
    BOOL hidden = controller.topViewController.toolbarItems.count == 0;
    [controller setToolbarHidden:hidden animated:NO];
    [weakSelf popIfRequested];
  });
}

- (void)popIfRequested
{
  if (self.popRequested && _screen && _screen == _navigation.topViewController) {
    // Keep the outgoing bar intact until UIKit animates it with the page.
    [_navigation popViewControllerAnimated:YES];
  }
}

- (void)updateHeaderItem
{
  if (self.onHeaderActionHidden) {
    if (_hidingHeaderItem) return;
    _hidingHeaderItem = YES;
    BOOL visible = _headerItem && [_screen.navigationItem.rightBarButtonItems containsObject:_headerItem];
    BOOL animate = visible && self.active && _screen == _navigation.topViewController;
    [self setHeaderItemVisible:NO animated:animate];
    // UIKit has no completion for this animation. Hold the screen so a pop doesn't cut it off.
    NSTimeInterval delay = animate && !UIAccessibilityIsReduceMotionEnabled() ? 0.35 : 0;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(delay * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
      if (self.onHeaderActionHidden) self.onHeaderActionHidden(@{});
    });
    return;
  }
  _hidingHeaderItem = NO;
  if (!self.window || !self.active || !_screen || _screen != _navigation.topViewController) return;
  BOOL visible = self.headerSymbolName.length > 0;
  if (visible) {
    id<UIViewControllerTransitionCoordinator> transition = _screen.transitionCoordinator;
    if (transition) {
      if (!_waitingForTransition) {
        _waitingForTransition = YES;
        [transition animateAlongsideTransition:nil completion:^(id<UIViewControllerTransitionCoordinatorContext> context) {
          dispatch_async(dispatch_get_main_queue(), ^{
            self->_waitingForTransition = NO;
            [self updateHeaderItem];
          });
        }];
      }
      return;
    }
    if (!_headerItem) _headerItem = [self makeItemWithAction:@selector(pressHeader)];
    _headerItem.image = [UIImage systemImageNamed:self.headerSymbolName];
    _headerItem.accessibilityLabel = self.headerLabel;
    _headerItem.tintColor = self.glassColor;
  }
  [self setHeaderItemVisible:visible animated:YES];
}

- (void)press
{
  if (self.onAction) self.onAction(@{});
}

- (void)pressHeader
{
  if (self.onHeaderAction) self.onHeaderAction(@{});
}

@end

@interface JourneyToolbarActionManager : RCTViewManager
@end

@implementation JourneyToolbarActionManager
RCT_EXPORT_MODULE(JourneyToolbarAction)
RCT_EXPORT_VIEW_PROPERTY(onAction, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(symbolName, NSString)
RCT_EXPORT_VIEW_PROPERTY(label, NSString)
RCT_EXPORT_VIEW_PROPERTY(glassColor, UIColor)
RCT_EXPORT_VIEW_PROPERTY(active, BOOL)
RCT_EXPORT_VIEW_PROPERTY(headerLabel, NSString)
RCT_EXPORT_VIEW_PROPERTY(headerSymbolName, NSString)
RCT_EXPORT_VIEW_PROPERTY(onHeaderAction, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onHeaderActionHidden, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(popRequested, BOOL)

- (UIView *)view
{
  return [JourneyToolbarAction new];
}
@end
