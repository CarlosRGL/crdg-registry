'use client';

import type { ComponentType } from 'react';
import alert from './alert';
import alertDialog from './alert-dialog';
import avatar from './avatar';
import badge from './badge';
import breadcrumb from './breadcrumb';
import button from './button';
import card from './card';
import checkbox from './checkbox';
import collapsible from './collapsible';
import confirmDialog from './confirm-dialog';
import dialog from './dialog';
import dropdownMenu from './dropdown-menu';
import emptyState from './empty-state';
import errorState from './error-state';
import field from './field';
import formField from './form-field';
import icon from './icon';
import input from './input';
import inputOtp from './input-otp';
import label from './label';
import mobileTabBar from './mobile-tab-bar';
import modal from './modal';
import money from './money';
import navigationMenu from './navigation-menu';
import offlineBanner from './offline-banner';
import pageStates from './page-states';
import pagination from './pagination';
import placeholderPattern from './placeholder-pattern';
import popover from './popover';
import radioGroup from './radio-group';
import select from './select';
import separator from './separator';
import sheet from './sheet';
import sidebar from './sidebar';
import skeleton from './skeleton';
import skeletons from './skeletons';
import sonner from './sonner';
import spendingDots from './spending-dots';
import spinner from './spinner';
import stableLabel from './stable-label';
import switchExample from './switch';
import table from './table';
import tabs from './tabs';
import textarea from './textarea';
import toggle from './toggle';
import toggleGroup from './toggle-group';
import tooltip from './tooltip';
import useAppearance from './use-appearance';
import useMobile from './use-mobile';

/**
 * Example by registry item name. The source file of each is examples/{name}.tsx. The examples of
 * the templates are not here: a whole page is shown in a window of its own (app/preview).
 */
const EXAMPLES: Record<string, ComponentType> = {
    alert,
    'alert-dialog': alertDialog,
    avatar,
    badge,
    breadcrumb,
    button,
    card,
    checkbox,
    collapsible,
    'confirm-dialog': confirmDialog,
    dialog,
    'dropdown-menu': dropdownMenu,
    'empty-state': emptyState,
    'error-state': errorState,
    field,
    'form-field': formField,
    icon,
    input,
    'input-otp': inputOtp,
    label,
    'mobile-tab-bar': mobileTabBar,
    modal,
    money,
    'navigation-menu': navigationMenu,
    'offline-banner': offlineBanner,
    'page-states': pageStates,
    pagination,
    'placeholder-pattern': placeholderPattern,
    popover,
    'radio-group': radioGroup,
    select,
    separator,
    sheet,
    sidebar,
    skeleton,
    skeletons,
    sonner,
    'spending-dots': spendingDots,
    spinner,
    'stable-label': stableLabel,
    switch: switchExample,
    table,
    tabs,
    textarea,
    toggle,
    'toggle-group': toggleGroup,
    tooltip,
    'use-appearance': useAppearance,
    'use-mobile': useMobile,
};

export function ExamplePreview({ name }: { name: string }) {
    const Example = EXAMPLES[name];

    return Example ? <Example /> : null;
}
