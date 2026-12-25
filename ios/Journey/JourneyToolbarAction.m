#import <React/RCTViewManager.h>
#import <React/UIView+React.h>
#import <UIKit/UIKit.h>

@interface JourneyToolbarAction : UIView
@property (nonatomic, copy) RCTDirectEventBlock onAction;
@property (nonatomic, copy) NSString *symbolName;
@property (nonatomic, copy) NSString *label;
@property (nonatomic, strong) UIColor *glassColor;
@property (nonatomic, assign) BOOL active;
@end

@implementation JourneyToolbarAction {
  __weak UIViewController *_screen;
  __weak UINavigationController *_navigation;
  UIBarButtonItem *_item;
}

- (void)didMoveToWindow
{
  [super didMoveToWindow];
  if (!self.window && [_screen.toolbarItems containsObject:_item]) {
    _screen.toolbarItems = nil;
  }
  [self updateToolbar];
}

- (void)didSetProps:(NSArray<NSString *> *)changedProps
{
  [self updateToolbar];
}

- (void)updateToolbar
{
  if (self.window) {
    UIViewController *screen = self.reactViewController;
    if (screen.navigationController) {
      _screen = screen;
      _navigation = screen.navigationController;
      if (!_item) {
        _item = [[UIBarButtonItem alloc] initWithImage:nil
                                               style:UIBarButtonItemStylePlain
                                              target:self
                                              action:@selector(press)];
        if (@available(iOS 26.0, *)) _item.style = UIBarButtonItemStyleProminent;
      }
      _item.image = [UIImage systemImageNamed:self.symbolName ?: @""];
      _item.accessibilityLabel = self.label;
      _item.tintColor = self.glassColor;
      if (self.active && ![_screen.toolbarItems containsObject:_item]) {
        _screen.toolbarItems = @[[UIBarButtonItem flexibleSpaceItem], _item];
      }
    }
  }

  __weak UINavigationController *navigation = _navigation;
  dispatch_async(dispatch_get_main_queue(), ^{
    UINavigationController *controller = navigation;
    BOOL hidden = controller.topViewController.toolbarItems.count == 0;
    [controller setToolbarHidden:hidden animated:NO];
  });
}

- (void)press
{
  if (self.onAction) self.onAction(@{});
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

- (UIView *)view
{
  return [JourneyToolbarAction new];
}
@end
